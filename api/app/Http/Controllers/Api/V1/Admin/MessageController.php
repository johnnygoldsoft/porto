<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Resources\MessageResource;
use App\Models\ContactMessage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class MessageController extends ApiController
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', 'in:all,unread,read,archived'],
            'date_from' => ['nullable', 'date'],
            'date_to' => ['nullable', 'date', 'after_or_equal:date_from'],
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:50'],
        ]);

        $query = ContactMessage::query();
        $status = $filters['status'] ?? 'all';

        if ($status === 'archived') {
            $query->whereNotNull('archived_at');
        } else {
            $query->whereNull('archived_at');

            if ($status === 'unread') {
                $query->where('is_read', false);
            } elseif ($status === 'read') {
                $query->where('is_read', true);
            }
        }

        $query->when(
            ! empty($filters['search']),
            function ($q) use ($filters) {
                $term = '%'.addcslashes($filters['search'], '%_\\').'%';
                $q->where(function ($searchQuery) use ($term) {
                    $searchQuery->where('name', 'like', $term)
                        ->orWhere('email', 'like', $term)
                        ->orWhere('subject', 'like', $term)
                        ->orWhere('message', 'like', $term);
                });
            }
        );

        $query->when(
            ! empty($filters['date_from']),
            fn ($q) => $q->whereDate('created_at', '>=', $filters['date_from'])
        );

        $query->when(
            ! empty($filters['date_to']),
            fn ($q) => $q->whereDate('created_at', '<=', $filters['date_to'])
        );

        $perPage = (int) ($filters['per_page'] ?? 15);

        $messages = $query->latest()->paginate($perPage)->withQueryString();

        return MessageResource::collection($messages)
            ->additional(['message' => 'Messages récupérés.']);
    }

    public function show(ContactMessage $message): JsonResponse
    {
        return $this->success(
            MessageResource::make($message)->resolve(),
            'Message récupéré.'
        );
    }

    public function markRead(Request $request, ContactMessage $message): JsonResponse
    {
        $request->validate(['is_read' => ['nullable', 'boolean']]);

        $isRead = $request->has('is_read') ? $request->boolean('is_read') : true;

        $message->is_read = $isRead;
        $message->read_at = $isRead ? now() : null;
        $message->save();

        return $this->success(
            MessageResource::make($message)->resolve(),
            $isRead ? 'Message marqué comme lu.' : 'Message marqué comme non lu.'
        );
    }

    public function archive(Request $request, ContactMessage $message): JsonResponse
    {
        $request->validate(['archived' => ['nullable', 'boolean']]);

        $archived = $request->has('archived') ? $request->boolean('archived') : true;

        $message->archived_at = $archived ? now() : null;
        $message->save();

        return $this->success(
            MessageResource::make($message)->resolve(),
            $archived ? 'Message archivé.' : 'Message désarchivé.'
        );
    }

    public function destroy(ContactMessage $message): JsonResponse
    {
        $message->delete();

        return $this->success(null, 'Message supprimé.');
    }
}
