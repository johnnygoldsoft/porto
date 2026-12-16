<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\StoreContactRequest;
use App\Models\ContactMessage;
use Illuminate\Http\JsonResponse;

class ContactController extends ApiController
{
    public function store(StoreContactRequest $request): JsonResponse
    {
        // Honeypot: a filled "website" field means the submission comes from a bot.
        // We return a normal success response so bots cannot detect the trap.
        if ($request->filled('website')) {
            return $this->success(null, 'Merci, votre message a bien été envoyé.', 201);
        }

        $validated = $request->validated();

        ContactMessage::query()->create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'subject' => $validated['subject'],
            'message' => $validated['message'],
            'is_read' => false,
        ]);

        return $this->success(
            null,
            'Merci, votre message a bien été envoyé. Je vous répondrai dès que possible.',
            201
        );
    }
}
