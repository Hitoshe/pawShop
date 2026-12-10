package com.pawsstore.shop.controller;

import com.pawsstore.shop.dto.PagedResponse;
import com.pawsstore.shop.dto.product.ProductResponse;
import com.pawsstore.shop.service.ProductService;
import com.pawsstore.shop.specifications.ProductFilterParams;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class RestCatalogController {

    private final ProductService productService;

    @GetMapping
    public PagedResponse getAllProducts(@ModelAttribute ProductFilterParams params) {
        return productService.getProducts(params);
    }

    @GetMapping("/{id}")
    public ProductResponse getProduct(@PathVariable Long id) {
        return productService.getProduct(id);
    }
}