package com.pawsstore.shop.specifications;

import com.pawsstore.shop.model.Product;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.util.List;


public class ProductSpecification {

    private ProductSpecification() {

    }

    public static Specification<Product> hasTitle(String title) {
        if (title == null || title.isBlank()) {
            return Specification.unrestricted();
        }
        return ((root, query, criteriaBuilder) -> {
            String pattern = "%" + title.toLowerCase() + "%";
            return criteriaBuilder.or(
                    criteriaBuilder.like(criteriaBuilder.lower(root.get("title")), pattern),
                    criteriaBuilder.like(criteriaBuilder.lower(root.get("description")), pattern),
                    criteriaBuilder.like(criteriaBuilder.lower(criteriaBuilder.coalesce(root.get("titleEn"), "")), pattern),
                    criteriaBuilder.like(criteriaBuilder.lower(criteriaBuilder.coalesce(root.get("descriptionEn"), "")), pattern)
            );
        });
    }

    public static Specification<Product> hasPriceBetween(BigDecimal min, BigDecimal max) {

        if (min == null && max == null) {
            return Specification.unrestricted();
        }

        return ((root, query, criteriaBuilder) -> {
            if(min != null && max != null) {
                return criteriaBuilder.between(root.get("price"), min, max);
            }
            if(min != null) {
                return criteriaBuilder.greaterThanOrEqualTo(root.get("price"), min);
            }
                return criteriaBuilder.lessThanOrEqualTo(root.get("price"), max);
        });
    }

    public static Specification<Product> hasCategory(String category) {
        if (category == null || category.isBlank()) {
            return Specification.unrestricted();
        }
        List<String> words = switch (category.toLowerCase()) {
            case "dogs", "dog" -> List.of("собак", "щенк", "мяч", "ошейник", "поводок");
            case "cats", "cat" -> List.of("кош");
            case "other", "others" -> List.of("попуга", "птиц", "рыб", "аквариум", "хомяк", "грызун");
            default -> List.of(category.toLowerCase());
        };
        return (root, query, criteriaBuilder) -> {
            Predicate[] matches = words.stream()
                    .map(word -> "%" + word + "%")
                    .flatMap(pattern -> java.util.stream.Stream.of(
                            criteriaBuilder.like(criteriaBuilder.lower(root.get("title")), pattern),
                            criteriaBuilder.like(criteriaBuilder.lower(root.get("description")), pattern)
                    ))
                    .toArray(Predicate[]::new);
            return criteriaBuilder.or(matches);
        };
    }

    public static Specification<Product> isNotDeleted() {
        return (root, query, criteriaBuilder) -> criteriaBuilder.isNull(root.get("deletedAt"));
    }

    public static Specification<Product> hasRatingHigherThan(BigDecimal rating) {
            if(rating == null) {
                return Specification.unrestricted();
            }
        return ((root, query, criteriaBuilder) ->
            criteriaBuilder.greaterThanOrEqualTo(root.get("rating"), rating)
        );
    }

}
