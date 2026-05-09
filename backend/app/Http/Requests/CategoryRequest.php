<?php
namespace App\Http\Requests;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;

class CategoryRequest extends FormRequest {
    public function authorize() { return true; }
    public function rules() {
        $id = $this->route('category') ? $this->route('category') : null;
        return [
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'image_url' => 'nullable|string|url',
            'is_active' => 'boolean'
        ];
    }
    protected function prepareForValidation() {
        if ($this->has('name')) {
            $this->merge(['slug' => Str::slug($this->name)]);
        }
    }
}