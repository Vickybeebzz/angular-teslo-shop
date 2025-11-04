import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { Product } from '@products/interfaces/product-response.interface';
import { ProductCarousel } from "@products/components/product-carousel/product-carousel";
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormUtils } from '@utils/form-utils';
import { FormErrorLabel } from "@shared/components/pagination/form-error-label/form-error-label";
import { ProductsService } from '@products/services/products.service';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'product-details',
  imports: [ProductCarousel, ReactiveFormsModule, FormErrorLabel],
  templateUrl: './product-details.html',
})
export class ProductDetails implements OnInit{
  product = input.required<Product>();

  fb = inject(FormBuilder);
  productsService = inject(ProductsService);
  router = inject(Router);

  productForm = this.fb.group({
    title: ['', Validators.required],
    description: ['', Validators.required],
    slug: ['', [Validators.required, Validators.pattern(FormUtils.slugPattern)]],
    price: [0,[Validators.required, Validators.min(0)]],
    stock: [0,[Validators.required, Validators.min(0)]],
    sizes: [['']],
    images: [[]],
    tags: [''],
    gender: ['men',[Validators.required, Validators.pattern(/men|women|kid|unisex/)]]
  });

  wasSaved= signal(false);
  imageFileList: FileList|undefined = undefined;
  tempImages = signal<string[]>([]);

  imagesToCarousel = computed(()=> {
    const currentProductImages = [...this.product().images, ...this.tempImages()];


    return currentProductImages;
  })

  sizes = ['XS','S','M','L','XL','XXL'];

  ngOnInit(): void {
    this.setFormValue(this.product())
  }

  setFormValue(formLike: Partial<Product>){
    this.productForm.reset(formLike as any);
    this.productForm.patchValue({tags: formLike.tags?.join(',')});
  }

  onSizeClicked(size: string){
    const currentSizes = this.productForm.value.sizes ?? [];

    if( currentSizes.includes(size)){
      currentSizes.splice(currentSizes.indexOf(size),1);
    } else {
      currentSizes.push(size);
    }

    this.productForm.patchValue({sizes: currentSizes});
  }

  async onSubmit(){
    const isValid = this.productForm.valid;
    this.productForm.markAllAsTouched();

    if (!isValid) return;
    const formValue = this.productForm.value;

    const productLike: Partial<Product> = {
      ...(formValue as any),
      tags: formValue.tags
      ?.toLowerCase()
      .split(',')
      .map(tag => tag.trim()) ?? [],
    };

    if( this.product().id === 'new'){
      const product = await firstValueFrom( this.productsService.createProduct(productLike, this.imageFileList));
      console.log('Producto creado.');
      this.router.navigate(['/admin/products', (product).id]);

    } else{
        const product = await firstValueFrom(this.productsService.updateProduct(this.product().id, productLike, this.imageFileList));
        console.log('Producto cambiado.');
      }

    this.wasSaved.set(true);
    setTimeout(()=> {
      this.wasSaved.set(false);
    }, 3000)

  }

  onFilesChanged(event: Event){
    const fileList = (event.target as HTMLInputElement).files;
    this.imageFileList = fileList ?? undefined;

    const imageUrls = Array.from(fileList ?? []).map(file => URL.createObjectURL(file));

    this.tempImages.set(imageUrls);
  }
}
