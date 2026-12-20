<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Money moving through the master account. Client payments are read from paid invoices.
        Schema::create('account_txns', function (Blueprint $table) {
            $table->id();
            $table->string('type', 12)->index();                            // loan, invest, repay, transfer, refund
            $table->unsignedInteger('amount');
            $table->string('note', 255)->default('');
            $table->foreignId('quotation_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->dateTime('at')->index();
            $table->timestamps();
        });

        Schema::create('expenses', function (Blueprint $table) {
            $table->id();
            $table->unsignedInteger('amount');
            $table->string('category', 80);
            $table->string('note', 255)->default('');
            $table->string('project', 80)->nullable();
            $table->string('wallet', 80)->nullable();
            $table->string('receipt')->nullable();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->dateTime('at')->index();
            $table->timestamps();
        });

        Schema::create('ad_spends', function (Blueprint $table) {
            $table->id();
            $table->date('day')->index();
            $table->string('campaign', 160);
            $table->string('campaign_id', 60)->default('');
            $table->decimal('usd', 10, 2);
            $table->decimal('rate', 8, 2);
            $table->decimal('fee_percent', 5, 2)->default(0);
            $table->unsignedInteger('amount');                              // BDT
            $table->unsignedInteger('messages')->default(0);
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('dollar_rates', function (Blueprint $table) {
            $table->date('day')->primary();
            $table->decimal('rate', 8, 2);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['dollar_rates', 'ad_spends', 'expenses', 'account_txns'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
