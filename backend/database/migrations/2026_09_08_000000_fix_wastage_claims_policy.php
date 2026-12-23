<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement('alter policy tenant_facility_isolation_wastages on wastages using (tenant_id = public.swasthya_rls_tenant_id()) with check (tenant_id = public.swasthya_rls_tenant_id())');
    }

    public function down(): void
    {
        DB::statement("alter policy tenant_facility_isolation_wastages on wastages using (tenant_id = current_setting('app.tenant_id')::uuid) with check (tenant_id = current_setting('app.tenant_id')::uuid)");
    }
};
