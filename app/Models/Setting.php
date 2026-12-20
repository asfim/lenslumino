<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Key/value settings. Defaults live in config/lenslumino.php and apply until a value is saved. */
class Setting extends Model
{
    protected $primaryKey = 'key';

    protected $keyType = 'string';

    public $incrementing = false;

    protected $guarded = [];

    protected $casts = ['value' => 'array'];

    public static function read(string $key): mixed
    {
        $default = config("lenslumino.defaults.$key");
        $value = static::find($key)?->value;

        if ($value === null) {
            return $default;
        }

        // A keyed default gains new keys over time; keep them available to older saved values.
        return is_array($default) && ! array_is_list($default) ? array_replace($default, $value) : $value;
    }

    public static function write(string $key, mixed $value): void
    {
        static::updateOrCreate(['key' => $key], ['value' => $value]);
    }
}
