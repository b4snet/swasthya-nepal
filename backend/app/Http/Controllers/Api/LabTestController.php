<?php

namespace App\Http\Controllers\Api;

use App\Exceptions\ApiException;
use App\Http\Controllers\Controller;
use App\Http\Requests\Lab\StoreLabTestRequest;
use App\Models\LabTest;
use App\Models\Organization;
use App\Support\AccessCheck;
use App\Support\AuditLogger;
use App\Support\Envelope;
use App\Support\ErrorCodes;
use App\Support\FacilityScope;
use App\Support\TenantContext;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * The lab/radiology test catalog (DATABASE.md §3.25) — the reference for
 * ordering investigations, mirroring the formulary pattern. Catalog items
 * are tenant+facility scoped; retired tests stay referenced by order history.
 */
final class LabTestController extends Controller
{
    public function __construct(
        private readonly AuditLogger $audit,
    ) {}

    public function index(Request $request, Organization $organization): JsonResponse
    {
        AccessCheck::organization($organization->getKey(), write: false);

        $context = TenantContext::current();
        $query = LabTest::query()
            ->where('tenant_id', $organization->getKey())
            ->orderBy('name');

        if (! $context->isPlatform && $context->facilityId() !== null) {
            $query->where('facility_id', $context->facilityId());
        }

        $tests = $query->get()
            ->map(fn (LabTest $test): array => self::present($test))
            ->values();

        return Envelope::success(data: $tests, request: $request);
    }

    public function store(StoreLabTestRequest $request, Organization $organization): JsonResponse
    {
        AccessCheck::organization($organization->getKey(), write: true);

        $context = TenantContext::current();
        $facility = FacilityScope::resolve($request->validated('facilityId'), write: true);

        $test = LabTest::query()->create([
            'tenant_id' => $organization->getKey(),
            'facility_id' => $facility->getKey(),
            'code' => $request->validated('code'),
            'name' => $request->validated('name'),
            'category' => $request->validated('category', LabTest::CATEGORY_LABORATORY),
            'sample_type' => $request->validated('sampleType'),
            'unit' => $request->validated('unit'),
            'reference_range' => $request->validated('referenceRange'),
            'method' => $request->validated('method'),
            'status' => LabTest::STATUS_ACTIVE,
            'lock_version' => 0,
            'created_by' => $context->user?->getKey(),
        ]);

        $this->audit->record(
            'lab_test.created',
            'lab_test',
            $test->getKey(),
            ['code' => $test->code, 'name' => $test->name, 'category' => $test->category, 'facilityId' => $test->facility_id],
            $request,
        );

        return Envelope::success(data: self::present($test), status: 201, request: $request);
    }

    /**
     * PATCH /organizations/{organization}/lab-tests/{labTest} — update or
     * deactivate a catalog entry. Retired tests stay referenced by order
     * history (soft-deletable via the model).
     */
    public function update(Request $request, Organization $organization, LabTest $labTest): JsonResponse
    {
        AccessCheck::organization($organization->getKey(), write: true);

        $context = TenantContext::current();

        if ($labTest->tenant_id !== $organization->getKey()) {
            throw new ApiException(
                ErrorCodes::SCOPE_DENIED,
                'This test does not belong to this organization.',
                403,
            );
        }

        $data = $request->validate([
            'name' => 'sometimes|string|max:255',
            'category' => 'sometimes|string|max:100',
            'sampleType' => 'sometimes|string|max:100',
            'unit' => 'sometimes|string|max:50',
            'referenceRange' => 'sometimes|string|max:255',
            'method' => 'sometimes|string|max:255',
            'status' => 'sometimes|string|in:active,inactive',
        ]);

        $mapped = [];
        if (isset($data['name'])) {
            $mapped['name'] = $data['name'];
        }
        if (isset($data['category'])) {
            $mapped['category'] = $data['category'];
        }
        if (isset($data['sampleType'])) {
            $mapped['sample_type'] = $data['sampleType'];
        }
        if (isset($data['unit'])) {
            $mapped['unit'] = $data['unit'];
        }
        if (isset($data['referenceRange'])) {
            $mapped['reference_range'] = $data['referenceRange'];
        }
        if (isset($data['method'])) {
            $mapped['method'] = $data['method'];
        }
        if (isset($data['status'])) {
            $mapped['status'] = $data['status'];
        }

        $mapped['updated_by'] = $context->user?->getKey();

        $labTest->update($mapped);

        $this->audit->record(
            'lab_test.updated',
            'lab_test',
            $labTest->getKey(),
            ['code' => $labTest->code, 'name' => $labTest->name, 'status' => $labTest->status],
            $request,
        );

        return Envelope::success(data: self::present($labTest->fresh()), request: $request);
    }

    /**
     * @return array<string, mixed>
     */
    private static function present(LabTest $test): array
    {
        return [
            'id' => $test->getKey(),
            'facilityId' => $test->facility_id,
            'code' => $test->code,
            'name' => $test->name,
            'category' => $test->category,
            'sampleType' => $test->sample_type,
            'unit' => $test->unit,
            'referenceRange' => $test->reference_range,
            'method' => $test->method,
            'status' => $test->status,
        ];
    }
}
