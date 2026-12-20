<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // What a client's package owes the design team.
        Schema::create('design_orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->nullable()->unique()->constrained()->cascadeOnDelete();
            $table->string('name', 160);
            $table->unsignedInteger('total');
            $table->unsignedInteger('done')->default(0);
            $table->unsignedInteger('motion_total')->default(0);            // part of total
            $table->unsignedInteger('motion_done')->default(0);             // part of done
            $table->unsignedSmallInteger('deadline_days')->default(30);
            $table->dateTime('onboarded_at');
            $table->boolean('closed')->default(false);                      // client cancelled
            $table->timestamps();
        });

        Schema::create('design_jobs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('design_order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('member_id')->nullable()->constrained('users')->nullOnDelete();
            $table->unsignedTinyInteger('category')->default(0);
            $table->string('title', 200)->default('');
            $table->unsignedTinyInteger('round')->default(0);               // 0 original, 1-3 correction
            $table->string('file')->nullable();
            $table->string('thumb')->nullable();
            $table->dateTime('approved_at')->index();
            $table->timestamps();
        });

        Schema::create('video_orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->nullable()->unique()->constrained()->cascadeOnDelete();
            $table->string('name', 160);
            $table->unsignedSmallInteger('deadline_days')->default(30);
            $table->dateTime('onboarded_at');
            $table->boolean('closed')->default(false);
            $table->timestamps();
        });

        Schema::create('video_jobs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('video_order_id')->constrained()->cascadeOnDelete();
            $table->string('title', 200);
            $table->unsignedTinyInteger('category')->default(0);
            $table->unsignedTinyInteger('stage')->default(0)->index();      // 0-3 in progress, 4 delivered
            $table->boolean('urgent')->default(false);
            $table->dateTime('urgent_until')->nullable();
            $table->dateTime('hold_since')->nullable();
            $table->string('hold_reason', 255)->nullable();
            $table->unsignedInteger('held_seconds')->default(0);
            $table->timestamps();
        });

        Schema::create('video_stages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('video_job_id')->constrained()->cascadeOnDelete();
            $table->unsignedTinyInteger('stage');                           // 0 promoter, 1 script, 2 shoot, 3 edit
            $table->foreignId('member_id')->nullable()->constrained('users')->nullOnDelete();
            $table->dateTime('assigned_at');
            $table->dateTime('accepted_at')->nullable();
            $table->dateTime('done_at')->nullable()->index();
            $table->dateTime('due_at');
            $table->string('link', 500)->default('');
            $table->boolean('penalised')->default(false);
            $table->unique(['video_job_id', 'stage']);
        });

        Schema::create('corrections', function (Blueprint $table) {
            $table->id();
            $table->foreignId('video_job_id')->constrained()->cascadeOnDelete();
            $table->foreignId('member_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('note', 500);
            $table->unsignedTinyInteger('round')->default(1);
            $table->dateTime('requested_at');
            $table->dateTime('fixed_at')->nullable();
            $table->string('link', 500)->default('');
        });

        Schema::create('restrictions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('member_id')->constrained('users')->cascadeOnDelete();
            $table->string('reason', 400);
            $table->boolean('automatic')->default(false);
            $table->dateTime('at')->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['restrictions', 'corrections', 'video_stages', 'video_jobs', 'video_orders', 'design_jobs', 'design_orders'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
