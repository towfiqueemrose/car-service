<?php

namespace App\Mail;

use App\Models\Product;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ProductBackInStock extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Product $product) {}

    public function envelope(): Envelope
    {
        $name = $this->product->name['en'] ?: ($this->product->name['bn'] ?? '');

        return new Envelope(
            subject: "{$name} is back in stock",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.product-back-in-stock',
        );
    }
}
