package com.pawsstore.shop.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class PagedResponse<T> {

    @JsonProperty("items")
    private List<T> items;

    @JsonProperty("meta")
    private MetaInformation meta;

    public PagedResponse() {
    }

    public PagedResponse(List<T> items, MetaInformation meta) {
        this.items = items;
        this.meta = meta;
    }

    @Getter
    @Setter
    public static class MetaInformation {

        @JsonProperty("total_items")
        private long totalItems;

        @JsonProperty("total_pages")
        private int totalPages;

        @JsonProperty("current_page")
        private int currentPage;

        @JsonProperty("limit")
        private int limit;

        public MetaInformation() {
        }

        public MetaInformation(long totalItems, int totalPages, int currentPage, int limit) {
            this.totalItems = totalItems;
            this.totalPages = totalPages;
            this.currentPage = currentPage;
            this.limit = limit;
        }
    }
}