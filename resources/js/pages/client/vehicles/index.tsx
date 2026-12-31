import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useState, type FormEvent, type ReactNode } from 'react';
import { ClientCard, EmptyState } from '@/components/client/ClientUi';
import { CarIcon, CheckIcon, PlusIcon } from '@/components/icons';
import { ClientLayout } from '@/layouts/ClientLayout';
import { clientCopy } from '@/lib/clientCopy';
import type { ClientVehicle } from '@/lib/clientTypes';
import { formatNumber } from '@/lib/format';
import { useLanguage } from '@/lib/i18n';
import {
    destroy as vehicleDestroy,
    store as vehicleStore,
    update as vehicleUpdate,
} from '@/routes/client/vehicles';

type Props = {
    vehicles: ClientVehicle[];
};

type VehicleField = 'registration' | 'car' | 'vehicle_type';
type VehicleErrors = Partial<Record<VehicleField, string>>;

const VEHICLE_TYPES = ['sedan', 'suv', 'microbus'];

function VehiclesIndex({ vehicles }: Props) {
    const { lang } = useLanguage();
    const copy = clientCopy[lang];
    const t = copy.vehicles;
    const { props: pageProps } = usePage<{
        flash?: { status?: string | null };
    }>();
    const status = pageProps.flash?.status ?? null;

    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState<ClientVehicle | null>(null);
    const [localErrors, setLocalErrors] = useState<VehicleErrors>({});
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [deleteProcessing, setDeleteProcessing] = useState(false);

    const form = useForm({
        registration: '',
        car: '',
        vehicle_type: 'sedan',
    });

    const serverErrors = form.errors as Record<string, string | undefined>;

    const errorFor = (field: VehicleField): string | undefined => {
        if (localErrors[field]) {
            return localErrors[field];
        }

        if (field === 'registration') {
            if (serverErrors.registration_key) {
                return t.errors.registrationTaken;
            }

            return serverErrors.registration
                ? t.errors.registration
                : undefined;
        }

        if (field === 'car') {
            return serverErrors.car ? t.errors.car : undefined;
        }

        return serverErrors.vehicle_type ? t.errors.vehicleType : undefined;
    };

    const clearError = (field: VehicleField) => {
        setLocalErrors((current) => {
            if (!current[field]) {
                return current;
            }

            const next = { ...current };
            delete next[field];

            return next;
        });
        form.clearErrors(field);
    };

    const openAddForm = () => {
        setEditing(null);
        setLocalErrors({});
        form.clearErrors();
        form.setData({
            registration: '',
            car: '',
            vehicle_type: 'sedan',
        });
        setFormOpen(true);

        window.requestAnimationFrame(() => {
            document.getElementById('vehicle-registration')?.focus();
        });
    };

    const openEditForm = (vehicle: ClientVehicle) => {
        setEditing(vehicle);
        setLocalErrors({});
        form.clearErrors();
        form.setData({
            registration: vehicle.registration,
            car: vehicle.car,
            vehicle_type: vehicle.vehicleType,
        });
        setFormOpen(true);

        window.requestAnimationFrame(() => {
            document
                .getElementById('vehicle-registration')
                ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            document.getElementById('vehicle-registration')?.focus();
        });
    };

    const closeForm = () => {
        setFormOpen(false);
        setEditing(null);
        setLocalErrors({});
        form.clearErrors();
        form.reset();
    };

    const validate = (): VehicleErrors => {
        const next: VehicleErrors = {};
        const registration = form.data.registration.trim();
        const registrationKey = registration.replace(/[^A-Za-z0-9]/g, '');
        const car = form.data.car.trim();

        if (registration.length < 4 || registrationKey.length < 4) {
            next.registration = t.errors.registration;
        }

        if (car.length < 2) {
            next.car = t.errors.car;
        }

        if (!VEHICLE_TYPES.includes(form.data.vehicle_type)) {
            next.vehicle_type = t.errors.vehicleType;
        }

        return next;
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (form.processing) {
            return;
        }

        const nextErrors = validate();
        setLocalErrors(nextErrors);

        if (Object.keys(nextErrors).length > 0) {
            const firstInvalid = (
                ['registration', 'car', 'vehicle_type'] as VehicleField[]
            ).find((field) => Boolean(nextErrors[field]));

            if (firstInvalid) {
                const element = document.getElementById(
                    firstInvalid === 'vehicle_type'
                        ? 'vehicle-type'
                        : `vehicle-${firstInvalid}`,
                );

                window.requestAnimationFrame(() => {
                    element?.focus();
                });
            }

            return;
        }

        form.clearErrors();

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                closeForm();
            },
        };

        if (editing) {
            form.put(vehicleUpdate(editing.id).url, options);
        } else {
            form.post(vehicleStore().url, options);
        }
    };

    const deleteVehicle = (vehicle: ClientVehicle) => {
        if (deleteProcessing) {
            return;
        }

        setDeleteProcessing(true);

        router.delete(vehicleDestroy(vehicle.id).url, {
            preserveScroll: true,
            onFinish: () => {
                setDeleteProcessing(false);
                setDeletingId(null);
            },
        });
    };

    const statusMessage =
        status === 'vehicle-created'
            ? t.created
            : status === 'vehicle-updated'
              ? t.updated
              : status === 'vehicle-deleted'
                ? t.deleted
                : null;

    return (
        <>
            <Head title={t.metaTitle}>
                <meta name="robots" content="noindex, nofollow" />
            </Head>

            <div className="space-y-5">
                {statusMessage ? (
                    <div
                        role="status"
                        className="flex items-start gap-2.5 border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-relaxed text-emerald-800"
                    >
                        <CheckIcon
                            className="mt-0.5 h-4 w-4 shrink-0"
                            aria-hidden="true"
                        />
                        <span>{statusMessage}</span>
                    </div>
                ) : null}

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-muted">
                        {t.countLabel.replace(
                            '{count}',
                            formatNumber(vehicles.length, lang),
                        )}
                    </p>
                    {!formOpen ? (
                        <button
                            type="button"
                            onClick={openAddForm}
                            className="btn btn-primary h-11 px-5 text-[11px]"
                        >
                            <PlusIcon className="h-4 w-4" aria-hidden="true" />
                            {t.addButton}
                        </button>
                    ) : null}
                </div>

                {formOpen ? (
                    <ClientCard className="border-t-4 border-t-brand p-5 sm:p-6">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <h2 className="headline text-xl text-ink sm:text-2xl">
                                    {editing ? t.formEditTitle : t.formAddTitle}
                                </h2>
                                <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
                                    {t.formText}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={closeForm}
                                disabled={form.processing}
                                className="inline-flex h-9 cursor-pointer items-center border border-line bg-white px-3.5 text-xs font-semibold text-ink transition-colors hover:border-ink/40 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {t.cancel}
                            </button>
                        </div>

                        <form
                            onSubmit={submit}
                            noValidate
                            className="mt-5 space-y-5"
                        >
                            <div>
                                <label
                                    htmlFor="vehicle-registration"
                                    className="field-label"
                                >
                                    {t.registrationLabel}{' '}
                                    <span
                                        className="text-brand"
                                        aria-hidden="true"
                                    >
                                        *
                                    </span>
                                </label>
                                <input
                                    id="vehicle-registration"
                                    name="registration"
                                    type="text"
                                    value={form.data.registration}
                                    onChange={(event) => {
                                        form.setData(
                                            'registration',
                                            event.target.value,
                                        );
                                        clearError('registration');
                                    }}
                                    placeholder={t.registrationPlaceholder}
                                    autoComplete="off"
                                    dir="ltr"
                                    aria-invalid={Boolean(
                                        errorFor('registration'),
                                    )}
                                    className="field font-en tracking-[0.04em] uppercase"
                                />
                                {errorFor('registration') ? (
                                    <p
                                        id="vehicle-registration-error"
                                        className="mt-1.5 text-xs text-red-600"
                                    >
                                        {errorFor('registration')}
                                    </p>
                                ) : (
                                    <p className="mt-1.5 text-xs text-muted">
                                        {t.registrationHint}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="vehicle-car"
                                        className="field-label"
                                    >
                                        {t.carLabel}{' '}
                                        <span
                                            className="text-brand"
                                            aria-hidden="true"
                                        >
                                            *
                                        </span>
                                    </label>
                                    <input
                                        id="vehicle-car"
                                        name="car"
                                        type="text"
                                        value={form.data.car}
                                        onChange={(event) => {
                                            form.setData(
                                                'car',
                                                event.target.value,
                                            );
                                            clearError('car');
                                        }}
                                        placeholder={t.carPlaceholder}
                                        aria-invalid={Boolean(errorFor('car'))}
                                        className="field"
                                    />
                                    {errorFor('car') ? (
                                        <p
                                            id="vehicle-car-error"
                                            className="mt-1.5 text-xs text-red-600"
                                        >
                                            {errorFor('car')}
                                        </p>
                                    ) : null}
                                </div>

                                <div>
                                    <label
                                        htmlFor="vehicle-type"
                                        className="field-label"
                                    >
                                        {t.typeLabel}{' '}
                                        <span
                                            className="text-brand"
                                            aria-hidden="true"
                                        >
                                            *
                                        </span>
                                    </label>
                                    <select
                                        id="vehicle-type"
                                        name="vehicle_type"
                                        value={form.data.vehicle_type}
                                        onChange={(event) => {
                                            form.setData(
                                                'vehicle_type',
                                                event.target.value,
                                            );
                                            clearError('vehicle_type');
                                        }}
                                        aria-invalid={Boolean(
                                            errorFor('vehicle_type'),
                                        )}
                                        className="field"
                                    >
                                        {VEHICLE_TYPES.map((type) => (
                                            <option key={type} value={type}>
                                                {t.vehicleTypes[type] ?? type}
                                            </option>
                                        ))}
                                    </select>
                                    {errorFor('vehicle_type') ? (
                                        <p
                                            id="vehicle-type-error"
                                            className="mt-1.5 text-xs text-red-600"
                                        >
                                            {errorFor('vehicle_type')}
                                        </p>
                                    ) : null}
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5">
                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    aria-busy={form.processing}
                                    className="btn btn-primary h-12"
                                >
                                    {form.processing ? (
                                        <>
                                            <span
                                                className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white motion-reduce:animate-none"
                                                aria-hidden="true"
                                            />
                                            {editing ? t.updating : t.saving}
                                        </>
                                    ) : editing ? (
                                        t.update
                                    ) : (
                                        t.save
                                    )}
                                </button>
                                <button
                                    type="button"
                                    onClick={closeForm}
                                    disabled={form.processing}
                                    className="btn h-12 border border-line bg-white px-6 text-ink hover:border-brand hover:text-brand"
                                >
                                    {t.cancel}
                                </button>
                            </div>
                        </form>
                    </ClientCard>
                ) : null}

                {vehicles.length === 0 ? (
                    !formOpen ? (
                        <EmptyState
                            title={t.emptyTitle}
                            text={t.emptyText}
                            action={
                                <button
                                    type="button"
                                    onClick={openAddForm}
                                    className="btn btn-primary h-11 px-5 text-[11px]"
                                >
                                    <PlusIcon
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                    {t.addButton}
                                </button>
                            }
                        />
                    ) : null
                ) : (
                    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {vehicles.map((vehicle) => (
                            <li key={vehicle.id}>
                                <ClientCard className="flex h-full flex-col p-5">
                                    <div className="flex items-start gap-3.5">
                                        <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-line bg-mist/60 text-brand">
                                            <CarIcon
                                                className="h-5 w-5"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <div className="min-w-0">
                                            <p className="inline-flex max-w-full border border-ink/15 bg-mist/60 px-2.5 py-1 font-en text-xs font-semibold tracking-[0.06em] break-all text-ink uppercase">
                                                {vehicle.registration}
                                            </p>
                                            <h2 className="headline mt-3 text-lg text-ink sm:text-xl">
                                                {vehicle.car}
                                            </h2>
                                            <p className="mt-1 text-sm text-muted">
                                                {t.vehicleTypes[
                                                    vehicle.vehicleType
                                                ] ?? vehicle.vehicleType}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-5 border-t border-line pt-4">
                                        {deletingId === vehicle.id ? (
                                            <div>
                                                <p className="text-xs font-semibold text-red-700">
                                                    {t.deleteConfirm}
                                                </p>
                                                <div className="mt-3 flex flex-wrap gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            deleteVehicle(
                                                                vehicle,
                                                            )
                                                        }
                                                        disabled={
                                                            deleteProcessing
                                                        }
                                                        className="inline-flex h-9 cursor-pointer items-center justify-center bg-red-600 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                                                    >
                                                        {t.deleteConfirmButton}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setDeletingId(null);
                                                        }}
                                                        disabled={
                                                            deleteProcessing
                                                        }
                                                        className="inline-flex h-9 cursor-pointer items-center justify-center border border-line bg-white px-3.5 text-xs font-semibold text-ink transition-colors hover:border-ink/40 disabled:cursor-not-allowed disabled:opacity-60"
                                                    >
                                                        {t.keepButton}
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex flex-wrap items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openEditForm(vehicle)
                                                    }
                                                    className="inline-flex h-9 cursor-pointer items-center justify-center border border-line bg-white px-3.5 text-xs font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
                                                >
                                                    {t.editButton}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setDeletingId(
                                                            vehicle.id,
                                                        );
                                                    }}
                                                    className="inline-flex h-9 cursor-pointer items-center justify-center border border-red-200 bg-white px-3.5 text-xs font-semibold text-red-700 transition-colors hover:border-red-300 hover:bg-red-50"
                                                >
                                                    {t.deleteButton}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </ClientCard>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </>
    );
}

VehiclesIndex.layout = (page: ReactNode) => (
    <ClientLayout active="vehicles">{page}</ClientLayout>
);

export default VehiclesIndex;
