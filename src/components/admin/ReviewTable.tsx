'use client';

import React, { useState } from 'react';
import { Review, Product } from '@/types/ecommerce';
import { formatDateTime } from '@/utils/formatters';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Search, Star, Trash2, User, MessageSquare, Check, X } from 'lucide-react';
import { deleteReview, updateAdminReply } from '@/app/actions/reviews';

interface ReviewTableProps {
  initialReviews: (Review & { product?: Product })[];
}

export function ReviewTable({ initialReviews }: ReviewTableProps) {
  const [reviews, setReviews] = useState(initialReviews);
  const [searchTerm, setSearchTerm] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [savingReplyId, setSavingReplyId] = useState<string | null>(null);

  const filteredReviews = reviews.filter((review) => {
    const matchesSearch =
      review.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.comment.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (review.adminReply || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (review.product?.name || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const handleDelete = async (id: string, productId: string) => {
    if (!confirm('Are you sure you want to delete this review?')) return;

    setDeletingId(id);
    const res = await deleteReview(id, productId);
    if (res.success) {
      setReviews(reviews.filter((r) => r.id !== id));
    } else {
      alert('Failed to delete review');
    }
    setDeletingId(null);
  };

  const handleStartReply = (review: Review) => {
    setReplyingId(review.id);
    setReplyText(review.adminReply || '');
  };

  const handleCancelReply = () => {
    setReplyingId(null);
    setReplyText('');
  };

  const handleSaveReply = async (id: string) => {
    setSavingReplyId(id);
    const res = await updateAdminReply(id, replyText);
    if (res.success) {
      setReviews(
        reviews.map((r) =>
          r.id === id
            ? { ...r, adminReply: res.adminReply, adminRepliedAt: res.adminRepliedAt }
            : r
        )
      );
      setReplyingId(null);
      setReplyText('');
    } else {
      alert(res.error || 'Failed to update admin reply');
    }
    setSavingReplyId(null);
  };

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <CardTitle>Customer Reviews ({filteredReviews.length})</CardTitle>
        <div className="w-full sm:w-64">
          <Input
            placeholder="Search reviews..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-100 dark:border-zinc-800 text-slate-400">
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Rating</th>
                <th className="py-3 px-4">Comment & Response</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredReviews.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No reviews found.
                  </td>
                </tr>
              ) : (
                filteredReviews.map((review) => (
                  <tr
                    key={review.id}
                    className="border-b border-slate-50 dark:border-zinc-800/50 hover:bg-slate-50/50 dark:hover:bg-zinc-800/50 align-top"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-zinc-800 flex items-center justify-center">
                          <User className="w-3.5 h-3.5 text-slate-500" />
                        </div>
                        <span className="font-medium text-slate-900 dark:text-white whitespace-nowrap">
                          {review.userName}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                      {review.product?.name || review.productId}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1 text-amber-400">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        <span className="font-semibold text-xs text-slate-700 dark:text-slate-300">
                          {review.rating}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 max-w-sm">
                      <p className="text-slate-600 dark:text-slate-300 mb-2">{review.comment}</p>
                      {replyingId === review.id ? (
                        <div className="mt-2 space-y-2">
                          <textarea
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder="Write an official response..."
                            rows={2}
                            className="w-full p-2 text-xs rounded border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-amber-500"
                          />
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              disabled={savingReplyId === review.id}
                              onClick={() => handleSaveReply(review.id)}
                              className="h-7 px-2 text-xs bg-amber-600 hover:bg-amber-700 text-white"
                            >
                              <Check className="w-3 h-3 mr-1" />
                              {savingReplyId === review.id ? 'Saving...' : 'Save'}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={handleCancelReply}
                              className="h-7 px-2 text-xs text-slate-500"
                            >
                              <X className="w-3 h-3 mr-1" />
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : review.adminReply ? (
                        <div className="bg-amber-50/50 dark:bg-amber-950/20 border-l-2 border-amber-500 p-2 rounded text-xs">
                          <span className="font-semibold text-amber-700 dark:text-amber-400">Official Reply: </span>
                          <span className="text-slate-700 dark:text-slate-300">{review.adminReply}</span>
                        </div>
                      ) : null}
                    </td>
                    <td className="py-3 px-4 text-slate-500 text-xs whitespace-nowrap">
                      {formatDateTime(review.createdAt)}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleStartReply(review)}
                          title={review.adminReply ? 'Edit Response' : 'Reply to Review'}
                          className="text-amber-600 hover:text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950/30 p-1.5 h-auto"
                        >
                          <MessageSquare className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={deletingId === review.id}
                          onClick={() => handleDelete(review.id, review.productId)}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 p-1.5 h-auto"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

