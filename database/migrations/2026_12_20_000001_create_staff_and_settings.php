<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('department', 20)->default('sales')->index();   // sales, design, content, acc
            $table->string('role', 20)->default('member');                 // admin, head, member
            $table->json('positions')->nullable();                         // content team: ed, cam, sw
            $table->json('menus')->nullable();
            $table->boolean('can_view_portals')->default(false);
            $table->boolean('own_only')->default(false);
            $table->boolean('can_view_money')->default(false);
            $table->unsignedInteger('salary')->default(0);
            $table->boolean('active')->default(true)->index();
            $table->dateTime('last_login_at')->nullable();
        });

        Schema::create('settings', function (Blueprint $table) {
            $table->string('key', 60)->primary();
            $table->json('value')->nullable();
            $table->timestamps();
        });

        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('body', 600);
            $table->dateTime('at')->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
        Schema::dropIfExists('settings');
        Schema::table('users', fn (Blueprint $table) => $table->dropColumn([
            'department', 'role', 'positions', 'menus', 'can_view_portals', 'own_only', 'can_view_money', 'salary', 'active', 'last_login_at',
        ]));
    }
};
