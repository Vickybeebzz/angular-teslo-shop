import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { User } from '@auth/interfaces/user.interface';
import { Gender, Product, ProductsResponse } from '@products/interfaces/product-response.interface';
import { delay, forkJoin, map, Observable, of, switchMap, tap } from 'rxjs';
import { environment } from 'src/environments/environment';


const baseUrl = environment.baseUrl;

const emptyProduct: Product = {
  id: 'new',
  title: '',
  price: 0,
  description: '',
  slug: '',
  stock: 0,
  sizes: [],
  gender: Gender.Kid,
  tags: [],
  images: [],
  user: {} as User,
};

interface Options {
  limit?: number;
  offset?: number;
  gender?: string;
}

@Injectable({providedIn: 'root'})
export class ProductsService {

  private http = inject(HttpClient);

  private productsCache = new Map<string, ProductsResponse>();
  private productCache = new Map <string, Product>();

  getProducts(options: Options): Observable<ProductsResponse> {

    const {limit = 9, offset = 0, gender = ''} = options;

    const key = `${limit}-${offset}-${gender}`;
    if(this.productsCache.has(key)){
      return of (this.productsCache.get(key)!);
    }



    return this.http
    .get<ProductsResponse>(`${baseUrl}/products`, {
      params: {
        limit,
        offset,
        gender,
      }
    })
    .pipe(
      tap((resp)=> this.productsCache.set(key,resp))
    );
  }

  getProductByIdSlug (idSlug: string): Observable<Product>{

    const key = idSlug;

    if(this.productCache.has(key)){
      return of(this.productCache.get(key)!);
    }

    return this.http
    .get<Product>(`${baseUrl}/products/${idSlug}`).pipe(
      delay(2000),
      tap(resp => this.productCache.set(key,resp))
    );
  }

  getProductById(id: string): Observable<Product>{
    const key = id;

    if (key === 'new'){
      return of(emptyProduct);
    }
    if(this.productCache.has(key)){
      return of(this.productCache.get(key)!);
    }

    return this.http
    .get<Product>(`${baseUrl}/products/${key}`).pipe(
      delay(2000),
      tap(resp => this.productCache.set(key,resp))
    );
  }

  updateProduct(id: string, productLike: Partial<Product>, imageFileList?: FileList): Observable<Product>{

    const currentImages = productLike.images ?? [];

    return this.uploadImages(imageFileList).pipe(
      map(imageNames => ({
        ...productLike,
        images: [...currentImages, ...imageNames]
      })),
      switchMap((updatedProduct)=>this.http.patch<Product>(`${baseUrl}/products/${id}`, updatedProduct)),
      tap((product)=>this.updateProductCache(product))
    )
  }

  createProduct(productLike: Partial<Product>, imageFileList?: FileList): Observable<Product>{
    return this.http.post<Product>(`${baseUrl}/products`, productLike).pipe(
      tap((product)=>this.updateProductCache(product))
    );
  }

  updateProductCache(product:Product){
    const productId = product.id;

    this.productCache.set(productId, product);

    this.productsCache.forEach( productResponse => {
      productResponse.products = productResponse.products.map((currentProduct) => {
        return currentProduct.id === product.id ? product : currentProduct;
      })
    })

    console.log('Caché actualizado.');
  }

  //Tome un Filelist y lo suba

  uploadImages(images?: FileList): Observable<string[]>{
    if(!images) return of([]);

    const uploadObservables= Array.from(images).map(imageFile => this.uploadImage(imageFile));

    console.log(uploadObservables);

    return forkJoin(uploadObservables).pipe(
      tap((imageNames)=>console.log({imageNames}))
    );

  }

  uploadImage(imageFile: File):Observable<string>{
    const formData = new FormData();
    formData.append('file', imageFile)

    return this.http.post<{fileName: string}>(`${baseUrl}/files/product`, formData)
    .pipe(
      map(resp => resp.fileName)
    );
  }

}
