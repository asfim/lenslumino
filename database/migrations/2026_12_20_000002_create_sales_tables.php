<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('leads', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('phone', 20)->index();
            $table->string('business', 160);
            $table->string('link', 255)->default('');
            $table->string('source', 40)->default('direct')->index();
            $table->string('manual_source', 60)->nullable();
            $table->unsignedTinyInteger('category')->nullable();
            $table->unsignedTinyInteger('business_age')->nullable();
            $table->unsignedTinyInteger('ad_budget')->nullable();
            $table->unsignedTinyInteger('start_speed')->nullable();
            $table->unsignedTinyInteger('score')->default(0);
            $table->json('answers')->nullable();                            // the rest of the form
            $table->unsignedTinyInteger('status')->default(0)->index();     // 0 new … 4 sold, 5 lost
            $table->string('lost_reason', 160)->nullable();
            $table->foreignId('owner_id')->nullable()->constrained('users')->nullOnDelete();
            $table->dateTime('follow_up_at')->nullable()->index();
            $table->dateTime('arrived_at')->index();
            $table->timestamps();
        });

        Schema::create('lead_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lead_id')->constrained()->cascadeOnDelete();
            $table->string('kind', 10);                                     // note, timeline
            $table->string('author', 120)->nullable();
            $table->text('body');
            $table->dateTime('at');
        });

        Schema::create('quotations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lead_id')->constrained()->restrictOnDelete();
            $table->foreignId('member_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('token', 48)->unique();                          // public link
            $table->unsignedTinyInteger('status')->default(0)->index();     // 0 draft, 1 sent, 2 confirmed
            $table->unsignedInteger('discount')->default(0);
            $table->unsignedSmallInteger('delivery_days')->default(30);
            $table->text('message')->nullable();
            $table->dateTime('issued_at')->index();
            $table->dateTime('accepted_at')->nullable();
            $table->string('accepted_by', 10)->nullable();                  // client, team
            $table->dateTime('pay_later_at')->nullable();
            $table->boolean('locked')->default(false);
            $table->dateTime('cancelled_at')->nullable();
            $table->string('cancel_reason', 160)->nullable();
            $table->unsignedInteger('refund_amount')->default(0);
            $table->unsignedInteger('write_off_amount')->default(0);
            $table->timestamps();
        });

        Schema::create('quotation_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('quotation_id')->constrained()->cascadeOnDelete();
            $table->string('service', 160);
            $table->string('kind', 10)->default('other');                   // post, ad, motion, video, other
            $table->unsignedInteger('qty');
            $table->unsignedInteger('price');
        });

        Schema::create('clients', function (Blueprint $table) {
            $table->id();
            $table->unsignedInteger('number')->unique();                    // LL-<number>
            $table->foreignId('lead_id')->constrained()->restrictOnDelete();
            $table->foreignId('quotation_id')->unique()->constrained()->restrictOnDelete();
            $table->foreignId('member_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('password')->nullable();
            $table->text('temp_password')->nullable();                      // encrypted, until the first login
            $table->rememberToken();
            $table->json('terms')->nullable();
            $table->dateTime('renewal_contacted_at')->nullable();
            $table->dateTime('reset_requested_at')->nullable();
            $table->dateTime('joined_at');
            $table->timestamps();
        });

        Schema::create('invoices', function (Blueprint $table) {
            $table->id();
            $table->foreignId('quotation_id')->constrained()->restrictOnDelete();
            $table->foreignId('client_id')->constrained()->restrictOnDelete();
            $table->unsignedTinyInteger('installment');
            $table->unsignedInteger('amount');
            // -3 written off, -2 cancelled, -1 not sent, 0 sent, 1 seen, 2 checking, 3 paid
            $table->tinyInteger('status')->default(-1)->index();
            $table->dateTime('issued_at')->nullable();
            $table->dateTime('due_at')->nullable();
            $table->dateTime('paid_at')->nullable()->index();
            $table->foreignId('confirmed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->unsignedTinyInteger('method')->nullable();              // 0 bKash, 1 Nagad, 2 bank, 3 cash
            $table->string('trx_id', 60)->nullable()->index();
            $table->string('screenshot')->nullable();
            $table->string('note', 255)->nullable();
            $table->dateTime('written_off_at')->nullable();
            $table->timestamps();
            $table->unique(['quotation_id', 'installment']);
        });

        Schema::create('feedback', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->constrained()->cascadeOnDelete();
            $table->string('subject', 200);
            $table->text('body');
            $table->string('screenshot')->nullable();
            $table->unsignedTinyInteger('status')->default(0);              // new, seen, working, solved
            $table->dateTime('at');
        });

        Schema::create('client_ads', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->constrained()->cascadeOnDelete();
            $table->string('campaign', 160);
            $table->string('platform', 40);
            $table->unsignedInteger('spend')->default(0);
            $table->unsignedInteger('messages')->default(0);
            $table->boolean('running')->default(true);
            $table->timestamps();
        });

        Schema::create('deliveries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->constrained()->cascadeOnDelete();
            $table->string('title', 160);
            $table->unsignedTinyInteger('type')->default(0);                // 0 design, 1 motion, 2 reel
            $table->date('due_on');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['deliveries', 'client_ads', 'feedback', 'invoices', 'clients', 'quotation_items', 'quotations', 'lead_events', 'leads'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
