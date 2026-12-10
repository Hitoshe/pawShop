package com.pawsstore.shop.controller;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@Controller
public class CatalogController {

    @GetMapping("/")
    public String showCatalog() {
        return "catalog";
    }

    @GetMapping("/product/{id}")
    public String showProduct(@PathVariable Long id, Model model) {
        model.addAttribute("productId", id);
        return "product-detail";
    }

    @GetMapping("/cart")
    public String showCart() {
        return "cart";
    }

    @GetMapping("/login")
    public String showLogin() {
        return "login";
    }

    @GetMapping("/registration")
    public String showRegistration() {
        return "registration";
    }

        @GetMapping("/about")
    public String showAbout() {
        return "about";
    }

    @GetMapping("/categories")
    public String showCategories() {
        return "categories";
    }

    @GetMapping("/deals")
    public String showDeals() {
        return "deals";
    }

    @GetMapping("/admin")
    public String showAdmin() {
        return "admin";
    }
}