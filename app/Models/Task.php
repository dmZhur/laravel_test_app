<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

// class Task extends Model
// {
//     use HasFactory;

//     protected $fillable = ['title', 'completed'];
// }


class Task extends Model
{
    use HasFactory;

    protected $fillable = ['title', 'completed', 'user_id'];

    protected $casts = [
        'completed' => 'bool',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function scopeOwnedBy($query, int $userId)
    {
        return $query->where('user_id', $userId);
    }
}