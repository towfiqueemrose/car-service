import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import {
    btnPrimary,
    btnSecondary,
    cardClass,
    Field,
    inputClass,
} from '@/components/admin/AdminUi';
import type { Localized } from '@/lib/adminTypes';
import {
    servicePriceForVehicle,
    toggleServiceSelection,
    vehicleRowsForServices,
} from '@/lib/bookingServices';
import type { ServiceSummary } from '@/lib/serviceTypes';

export type AdminBooking = {
    id?: number;
    reference?: string;
    name: string;
    phone: string;
    email: string | null;
    car: string;
    vehicleType: string;
    serviceSlug: string | null;
    serviceSlugs?: string[];
    preferredDate: string | null;
    slot: string;
    notes: string | null;
    status: string;
    adminNotes: string | null;
};

export type VehicleTypeOption = {
    id: string;
    label: Localized;
};

type BookingFormData = {
    name: string;
    phone: string;
    email: string;
    car: string;
    vehicleType: string;
    services: string[];
    preferredDate: string;
    slot: string;
    notes: string;
    status: string;
    adminNotes: string;
};

const slotSuggestions = [
    '09:00 AM – 11:00 AM',
    '11:00 AM – 01:00 PM',
    '02:00 PM – 04:00 PM',
    '04:00 PM – 06:00 PM',
    '06:00 PM – 08:00 PM',
];

export function BookingForm({
    booking,
    services,
    statuses,
    vehicleTypes,
    storeUrl,
    updateUrl,
    cancelUrl,
}: {
    booking: AdminBooking | null;
    services: ServiceSummary[];
    statuses: string[];
    vehicleTypes: VehicleTypeOption[];
    storeUrl: string;
    updateUrl?: string;
    cancelUrl: string;
}) {
    const form = useForm<BookingFormData>({
        name: booking?.name ?? '',
        phone: booking?.phone ?? '',
        email: booking?.email ?? '',
        car: booking?.car ?? '',
        vehicleType: booking?.vehicleType ?? vehicleTypes[0]?.id ?? 'sedan',
        services:
            booking?.serviceSlugs && booking.serviceSlugs.length > 0
                ? booking.serviceSlugs
                : booking?.serviceSlug
                  ? [booking.serviceSlug]
                  : [],
        preferredDate: booking?.preferredDate ?? '',
        slot: booking?.slot ?? '',
        notes: booking?.notes ?? '',
        status: booking?.status ?? 'pending',
        adminNotes: booking?.adminNotes ?? '',
    });
    const { data, setData } = form;
    const serviceErrors = form.errors as Record<string, string | undefined>;
    const availableVehicleRows = vehicleRowsForServices(
        services,
        data.services,
    );
    const baseVehicleOptions: VehicleTypeOption[] =
        availableVehicleRows.length > 0
            ? availableVehicleRows.map((row) => ({
                  id: row.id,
                  label: row.label,
              }))
            : vehicleTypes;
    const vehicleOptions: VehicleTypeOption[] =
        data.vehicleType &&
        !baseVehicleOptions.some((option) => option.id === data.vehicleType)
            ? [
                  ...baseVehicleOptions,
                  {
                      id: data.vehicleType,
                      label: {
                          bn: data.vehicleType,
                          en: data.vehicleType,
                      },
                  },
              ]
            : baseVehicleOptions;
    const toggleService = (slug: string) => {
        const result = toggleServiceSelection(
            services,
            data.services,
            slug,
            data.vehicleType,
        );

        setData({
            ...data,
            services: result.slugs,
            vehicleType: result.vehicleType,
        });
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (booking?.id && updateUrl) {
            form.put(updateUrl);
        } else {
            form.post(storeUrl);
        }
    };

    return (
        <form onSubmit={submit} className="space-y-6">
            <section className={cardClass}>
                <div className="border-b border-line px-5 py-4">
                    <h2 className="headline text-xl text-ink">
                        Customer & vehicle
                    </h2>
                </div>
                <div className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
                    <Field
                        label="Customer name"
                        htmlFor="booking-name"
                        required
                        error={form.errors.name}
                    >
                        <input
                            id="booking-name"
                            type="text"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            className={inputClass}
                        />
                    </Field>
                    <Field
                        label="Mobile number"
                        htmlFor="booking-phone"
                        required
                        error={form.errors.phone}
                    >
                        <input
                            id="booking-phone"
                            type="tel"
                            dir="ltr"
                            value={data.phone}
                            onChange={(e) => setData('phone', e.target.value)}
                            className={inputClass}
                        />
                    </Field>
                    <Field
                        label="Email (optional)"
                        htmlFor="booking-email"
                        error={form.errors.email}
                    >
                        <input
                            id="booking-email"
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            className={inputClass}
                        />
                    </Field>
                    <Field
                        label="Vehicle (make, model, year)"
                        htmlFor="booking-car"
                        required
                        error={form.errors.car}
                        className="md:col-span-2"
                    >
                        <input
                            id="booking-car"
                            type="text"
                            value={data.car}
                            onChange={(e) => setData('car', e.target.value)}
                            placeholder="Toyota Corolla 2018"
                            className={inputClass}
                        />
                    </Field>
                    <Field
                        label="Vehicle type"
                        htmlFor="booking-vehicle-type"
                        required
                        error={form.errors.vehicleType}
                    >
                        <select
                            id="booking-vehicle-type"
                            value={data.vehicleType}
                            onChange={(e) =>
                                setData('vehicleType', e.target.value)
                            }
                            className={inputClass}
                        >
                            {vehicleOptions.map((option) => (
                                <option key={option.id} value={option.id}>
                                    {option.label.en}
                                </option>
                            ))}
                        </select>
                    </Field>
                </div>
            </section>

            <section className={cardClass}>
                <div className="border-b border-line px-5 py-4">
                    <h2 className="headline text-xl text-ink">
                        Schedule & service
                    </h2>
                </div>
                <div className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
                    <Field
                        label="Services"
                        htmlFor="booking-services"
                        required
                        error={serviceErrors.services}
                        className="md:col-span-2 xl:col-span-3"
                    >
                        <p className="mb-2 text-xs text-muted">
                            Select one or more services for this booking.
                        </p>
                        <div
                            id="booking-services"
                            tabIndex={-1}
                            className="grid gap-2 md:grid-cols-2 xl:grid-cols-3"
                        >
                            {services.map((service) => {
                                const checked = data.services.includes(
                                    service.slug,
                                );

                                return (
                                    <label
                                        key={service.slug}
                                        className={`flex items-start gap-3 border p-3 transition-colors ${
                                            checked
                                                ? 'cursor-pointer border-brand bg-brand-soft/50'
                                                : 'cursor-pointer border-line bg-white hover:border-brand/60'
                                        }`}
                                    >
                                        <input
                                            type="checkbox"
                                            name="services"
                                            value={service.slug}
                                            checked={checked}
                                            onChange={() =>
                                                toggleService(service.slug)
                                            }
                                            className="mt-0.5 h-4 w-4 shrink-0 accent-brand"
                                        />
                                        <span className="min-w-0 flex-1">
                                            <span className="block text-sm font-semibold text-ink">
                                                {service.title.en}
                                            </span>
                                            <span className="mt-1 block text-xs text-muted">
                                                {service.category.en} ·{' '}
                                                {service.estimatedTime.en}
                                            </span>
                                            <span className="mt-1 block text-sm font-semibold text-ink tabular-nums">
                                                ৳
                                                {servicePriceForVehicle(
                                                    service,
                                                    data.vehicleType,
                                                ).toLocaleString('en-US')}
                                            </span>
                                        </span>
                                    </label>
                                );
                            })}
                        </div>
                    </Field>
                    <Field
                        label="Preferred date"
                        htmlFor="booking-date"
                        required
                        error={form.errors.preferredDate}
                    >
                        <input
                            id="booking-date"
                            type="date"
                            value={data.preferredDate}
                            onChange={(e) =>
                                setData('preferredDate', e.target.value)
                            }
                            className={inputClass}
                        />
                    </Field>
                    <Field
                        label="Time slot"
                        htmlFor="booking-slot"
                        required
                        error={form.errors.slot}
                    >
                        <input
                            id="booking-slot"
                            type="text"
                            list="booking-slot-options"
                            value={data.slot}
                            onChange={(e) => setData('slot', e.target.value)}
                            className={inputClass}
                        />
                        <datalist id="booking-slot-options">
                            {slotSuggestions.map((slot) => (
                                <option key={slot} value={slot} />
                            ))}
                        </datalist>
                    </Field>
                    <Field
                        label="Status"
                        htmlFor="booking-status"
                        required
                        error={form.errors.status}
                    >
                        <select
                            id="booking-status"
                            value={data.status}
                            onChange={(e) => setData('status', e.target.value)}
                            className={inputClass}
                        >
                            {statuses.map((status) => (
                                <option key={status} value={status}>
                                    {status.replace(/_/g, ' ')}
                                </option>
                            ))}
                        </select>
                    </Field>
                    <Field
                        label="Customer notes"
                        htmlFor="booking-notes"
                        error={form.errors.notes}
                        className="md:col-span-2"
                    >
                        <textarea
                            id="booking-notes"
                            rows={3}
                            value={data.notes}
                            onChange={(e) => setData('notes', e.target.value)}
                            className={inputClass}
                        />
                    </Field>
                    <Field
                        label="Internal admin notes"
                        htmlFor="booking-admin-notes"
                        error={form.errors.adminNotes}
                        className="md:col-span-2 xl:col-span-3"
                    >
                        <textarea
                            id="booking-admin-notes"
                            rows={3}
                            value={data.adminNotes}
                            onChange={(e) =>
                                setData('adminNotes', e.target.value)
                            }
                            className={inputClass}
                        />
                    </Field>
                </div>
            </section>

            <div className="sticky bottom-0 z-20 flex flex-wrap items-center justify-end gap-3 border border-line bg-white/95 px-5 py-3 backdrop-blur">
                {form.hasErrors ? (
                    <p className="mr-auto text-sm font-semibold text-red-600">
                        Please fix the highlighted fields before saving.
                    </p>
                ) : null}
                <Link href={cancelUrl} className={btnSecondary}>
                    Cancel
                </Link>
                <button
                    type="submit"
                    disabled={form.processing}
                    className={btnPrimary}
                >
                    {form.processing
                        ? 'Saving…'
                        : booking?.id
                          ? 'Update booking'
                          : 'Create booking'}
                </button>
            </div>
        </form>
    );
}
