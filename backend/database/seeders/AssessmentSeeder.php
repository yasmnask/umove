<?php

namespace Database\Seeders;

use App\Models\AssessmentDimension;
use App\Models\AssessmentIndicator;
use Illuminate\Database\Seeder;

class AssessmentSeeder extends Seeder
{
    public function run(): void
    {
        $dimensions = [
            ['slug' => 'produk', 'label' => 'Produk', 'status' => 'active'],
            ['slug' => 'branding', 'label' => 'Branding', 'status' => 'active'],
            ['slug' => 'pemasaran', 'label' => 'Pemasaran', 'status' => 'active'],
            ['slug' => 'keuangan', 'label' => 'Keuangan', 'status' => 'draft'],
            ['slug' => 'operasional', 'label' => 'Operasional', 'status' => 'active'],
            ['slug' => 'digital', 'label' => 'Digitalisasi', 'status' => 'active'],
            ['slug' => 'legalitas', 'label' => 'Legalitas dan Sertifikasi', 'status' => 'active'],
        ];

        $dimensionModels = [];

        foreach ($dimensions as $index => $dimension) {
            $dimensionModels[$dimension['slug']] = AssessmentDimension::updateOrCreate(
                ['slug' => $dimension['slug']],
                [
                    'label' => $dimension['label'],
                    'status' => $dimension['status'],
                    'sort_order' => $index,
                ],
            );
        }

        $rating = ['1 — Belum ada', '2 — Masih sangat sederhana', '3 — Cukup', '4 — Baik', '5 — Sangat baik'];
        $frequency = ['Tidak pernah', 'Jarang', 'Kadang-kadang', 'Sering', 'Sangat rutin'];
        $single = ['Sudah memiliki', 'Sedang dalam proses', 'Belum memiliki', 'Tidak yakin'];

        $indicators = [
            ['dimension' => 'legalitas', 'slug' => 'legalitas-nib', 'type' => 'single', 'options' => $single, 'question' => 'Apakah usaha kamu sudah memiliki NIB?'],
            ['dimension' => 'legalitas', 'slug' => 'legalitas-izin', 'type' => 'single', 'options' => ['Sudah memiliki / sesuai', 'Dalam proses', 'Belum memiliki', 'Tidak relevan'], 'question' => 'Apakah produk kamu sudah memiliki sertifikasi atau izin yang sesuai?'],
            ['dimension' => 'legalitas', 'slug' => 'legalitas-merek', 'type' => 'single', 'options' => $single, 'question' => 'Apakah merek usaha kamu sudah terdaftar?'],
            ['dimension' => 'legalitas', 'slug' => 'legalitas-paham', 'type' => 'rating', 'options' => $rating, 'question' => 'Seberapa baik kamu memahami legalitas yang diperlukan?'],
            ['dimension' => 'branding', 'slug' => 'branding-logo', 'type' => 'single', 'options' => $single, 'question' => 'Apakah usaha kamu memiliki logo?'],
            ['dimension' => 'branding', 'slug' => 'branding-visual', 'type' => 'rating', 'options' => $rating, 'question' => 'Seberapa konsisten identitas visual usaha kamu?'],
            ['dimension' => 'branding', 'slug' => 'branding-kemasan', 'type' => 'rating', 'options' => $rating, 'question' => 'Apakah kemasan produk sudah memiliki desain yang profesional?'],
            ['dimension' => 'branding', 'slug' => 'branding-positioning', 'type' => 'rating', 'options' => $rating, 'question' => 'Apakah positioning atau citra merek kamu sudah jelas?'],
            ['dimension' => 'pemasaran', 'slug' => 'pemasaran-strategi', 'type' => 'single', 'options' => $single, 'question' => 'Apakah usaha kamu memiliki strategi pemasaran?'],
            ['dimension' => 'pemasaran', 'slug' => 'pemasaran-rutin', 'type' => 'frequency', 'options' => $frequency, 'question' => 'Seberapa rutin kamu melakukan promosi?'],
            ['dimension' => 'pemasaran', 'slug' => 'pemasaran-konten', 'type' => 'frequency', 'options' => $frequency, 'question' => 'Seberapa sering kamu membuat konten promosi?'],
            ['dimension' => 'pemasaran', 'slug' => 'pemasaran-iklan', 'type' => 'single', 'options' => $single, 'question' => 'Apakah kamu pernah menjalankan promosi berbayar?'],
            ['dimension' => 'digital', 'slug' => 'digital-platform', 'type' => 'multiple', 'options' => ['Instagram', 'TikTok', 'WhatsApp Business', 'Website', 'Marketplace', 'Google Business Profile', 'Belum menggunakan'], 'question' => 'Platform digital apa yang digunakan usaha kamu?'],
            ['dimension' => 'digital', 'slug' => 'digital-aktif', 'type' => 'frequency', 'options' => $frequency, 'question' => 'Seberapa aktif media sosial usaha kamu?'],
            ['dimension' => 'digital', 'slug' => 'digital-website', 'type' => 'single', 'options' => $single, 'question' => 'Apakah usaha kamu memiliki website?'],
            ['dimension' => 'digital', 'slug' => 'digital-ditemukan', 'type' => 'frequency', 'options' => $frequency, 'question' => 'Apakah pelanggan dapat menemukan informasi usaha kamu dengan mudah secara online?'],
            ['dimension' => 'produk', 'slug' => 'produk-unggul', 'type' => 'rating', 'options' => $rating, 'question' => 'Apakah produk utama usaha kamu memiliki keunggulan yang jelas?'],
            ['dimension' => 'produk', 'slug' => 'produk-feedback', 'type' => 'frequency', 'options' => $frequency, 'question' => 'Seberapa rutin kamu mengevaluasi produk dari feedback pelanggan?'],
            ['dimension' => 'produk', 'slug' => 'produk-foto', 'type' => 'rating', 'options' => $rating, 'question' => 'Seberapa menarik foto produk kamu?'],
            ['dimension' => 'produk', 'slug' => 'produk-info', 'type' => 'rating', 'options' => $rating, 'question' => 'Apakah informasi produk sudah tersedia dengan jelas?'],
            ['dimension' => 'pemasaran', 'slug' => 'pelanggan-target', 'type' => 'single', 'options' => $single, 'question' => 'Apakah kamu sudah mengetahui target pelanggan utama?'],
            ['dimension' => 'produk', 'slug' => 'pelanggan-kebutuhan', 'type' => 'rating', 'options' => $rating, 'question' => 'Seberapa baik kamu memahami kebutuhan pelanggan?'],
            ['dimension' => 'produk', 'slug' => 'pelanggan-feedback', 'type' => 'frequency', 'options' => $frequency, 'question' => 'Seberapa rutin kamu mengumpulkan feedback pelanggan?'],
            ['dimension' => 'pemasaran', 'slug' => 'pelanggan-data', 'type' => 'single', 'options' => $single, 'question' => 'Apakah kamu memiliki data pelanggan yang dapat digunakan?'],
            ['dimension' => 'operasional', 'slug' => 'operasional-alur', 'type' => 'rating', 'options' => $rating, 'question' => 'Apakah proses operasional usaha sudah memiliki alur yang jelas?'],
            ['dimension' => 'operasional', 'slug' => 'operasional-transaksi', 'type' => 'frequency', 'options' => $frequency, 'question' => 'Seberapa rutin pencatatan transaksi dilakukan?'],
            ['dimension' => 'operasional', 'slug' => 'operasional-stok', 'type' => 'rating', 'options' => $rating, 'question' => 'Seberapa baik stok produk dipantau?'],
            ['dimension' => 'operasional', 'slug' => 'operasional-tools', 'type' => 'single', 'options' => $single, 'question' => 'Apakah kamu menggunakan tools digital untuk membantu operasional?'],
        ];

        $sortOrder = [];

        foreach ($indicators as $indicator) {
            $sortOrder[$indicator['dimension']] = ($sortOrder[$indicator['dimension']] ?? -1) + 1;

            AssessmentIndicator::updateOrCreate(
                ['slug' => $indicator['slug']],
                [
                    'assessment_dimension_id' => $dimensionModels[$indicator['dimension']]->id,
                    'question' => $indicator['question'],
                    'type' => $indicator['type'],
                    'options' => $indicator['options'],
                    'required' => true,
                    'validation_status' => 'needs-validation',
                    'sort_order' => $sortOrder[$indicator['dimension']],
                ],
            );
        }
    }
}
