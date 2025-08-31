<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Event extends Model
{
    use HasFactory;

    protected $fillable = [
        'calendar_id',
        'title',
        'description',
        'starts_at',
        'ends_at',
        'timezone',
        'all_day',
        'location'
    ];

    protected $casts = [
        'starts_at' => 'datetime',
        'ends_at'   => 'datetime',
        'all_day'   => 'boolean',
    ];

    public function calendar()
    {
        return $this->belongsTo(Calendar::class);
    }

    // scope to fetch events that belong to a given user (through their calendar)
    public function scopeOwnedBy($query, int $userId)
    {
        return $query->whereHas('calendar', fn($q) => $q->where('user_id', $userId));
    }
}
