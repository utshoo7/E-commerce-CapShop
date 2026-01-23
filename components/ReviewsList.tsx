"use client";

import React, { useEffect, useState } from "react";
import { AiFillStar as Star } from "react-icons/ai";
import { Toaster, toast } from "sonner";
import { Button } from "@/components/ui/button";

interface Review {
  id: number;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
  customer: {
    id: string;
    name: string;
    image: string | null;
  };
}

interface ReviewsListProps {
  productId: number;
  refreshTrigger?: number;
}

export function ReviewsList({ productId, refreshTrigger }: ReviewsListProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    fetchReviews();
    fetchCurrentUser();
  }, [productId, refreshTrigger]);

  const fetchCurrentUser = async () => {
    try {
      const response = await fetch("/api/auth/customer/profile");
      if (response.ok) {
        const data = await response.json();
        setCurrentUserId(data.customerId);
      }
    } catch (error) {
      console.error("Error fetching user:", error);
    }
  };

  const fetchReviews = async () => {
    try {
      setIsLoading(true);
      const url = `/api/reviews?productId=${productId}`;
      console.log("Fetching reviews from:", url);
      
      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      
      if (!response.ok) {
        console.error("Response not ok:", response.status);
        setReviews([]);
        return;
      }
      
      const data = await response.json();
      console.log("Fetched reviews:", data);
      setReviews(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      setReviews([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteReview = async (reviewId: number) => {
    if (!confirm("Are you sure you want to delete this review?")) {
      return;
    }

    try {
      const response = await fetch(`/api/reviews/${reviewId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast.success("Review deleted successfully");
        fetchReviews();
      } else {
        const error = await response.json();
        toast.error(error.error || "Failed to delete review");
      }
    } catch (error) {
      console.error("Error deleting review:", error);
      toast.error("Failed to delete review");
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Loading reviews...</p>
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No reviews yet. Be the first to review!</p>
      </div>
    );
  }

  const averageRating =
    reviews.length > 0
      ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
      : 0;

  return (
    <div className="space-y-6">
      <Toaster position="top-right" richColors />
      <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
        <div className="flex items-center gap-4">
          <div>
            <p className="text-3xl font-bold text-gray-900">{averageRating}</p>
            <p className="text-sm text-gray-500">Average Rating</p>
          </div>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                size={18}
                className={`${
                  star <= Math.round(Number(averageRating))
                    ? "fill-yellow-400 text-yellow-400"
                    : "text-gray-300"
                }`}
              />
            ))}
          </div>
          <p className="text-sm text-gray-600 ml-auto">{reviews.length} reviews</p>
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {reviews.map((review) => (
          <div
            key={review.id}
            className="bg-white p-4 rounded-lg border border-gray-200 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-3">
                {review.customer.image && (
                  <img
                    src={review.customer.image}
                    alt={review.customer.name}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                )}
                <div>
                  <p className="font-semibold text-gray-900">
                    {review.customer.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(review.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
              </div>

              {currentUserId === review.customer.id && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDeleteReview(review.id)}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  Delete
                </Button>
              )}
            </div>

            {/* Rating Stars */}
            <div className="flex gap-1 mb-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={16}
                  className={`${
                    star <= review.rating
                      ? "fill-yellow-400 text-yellow-400"
                      : "text-gray-300"
                  }`}
                />
              ))}
              <span className="text-sm text-gray-600 ml-2">
                {review.rating} out of 5
              </span>
            </div>

            {/* Review Title */}
            <h4 className="font-semibold text-gray-900 mb-1">{review.title}</h4>

            {/* Review Comment */}
            <p className="text-gray-700 text-sm leading-relaxed">
              {review.comment}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
