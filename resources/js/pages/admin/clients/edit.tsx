import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import {
    AdminPageHeader,
    btnPrimary,
    btnSecondary,
    cardClass,
    inputClass,
} from '@/components/admin/AdminUi';
import { AdminLayout } from '@/layouts/AdminLayout';
import { index as clientsIndex, update as clientsUpdate } from '@/routes/admin/clients';

type ClientRow = {
    id: number;
    name: string;
    email: string;
    phone: string | null;
};

function EditClient({ client }: { client: ClientRow }) {
    const form = useForm({
        name: client.name,
        email: client.email,
        phone: client.phone ?? '',
        password: '',
        password_confirmation: '',
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.put(clientsUpdate(client.id).url);
    };

    return (
        <>
            <Head title={`Edit ${client.name} — Admin`} />
            <AdminPageHeader
                eyebrow="Clients"
                title="Edit client"
                description="Update client account details."
                actions={
                    <Link href={clientsIndex().url} className={btnSecondary}>
                        Back to clients
                    </Link>
                }
            />

            <form onSubmit={submit} className={`${cardClass} max-w-3xl space-y-5 p-5 sm:p-6`}>
                <div className="grid gap-5 sm:grid-cols-2">
                    <label className="block">
                        <span className="mb-1.5 block text-sm font-medium text-ink">Name</span>
                        <input value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} className={inputClass} required />
                        {form.errors.name ? <p className="mt-1 text-xs text-red-600">{form.errors.name}</p> : null}
                    </label>
                    <label className="block">
                        <span className="mb-1.5 block text-sm font-medium text-ink">Email</span>
                        <input type="email" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} className={inputClass} required />
                        {form.errors.email ? <p className="mt-1 text-xs text-red-600">{form.errors.email}</p> : null}
                    </label>
                    <label className="block">
                        <span className="mb-1.5 block text-sm font-medium text-ink">Phone</span>
                        <input value={form.data.phone} onChange={(e) => form.setData('phone', e.target.value)} className={inputClass} />
                        {form.errors.phone ? <p className="mt-1 text-xs text-red-600">{form.errors.phone}</p> : null}
                    </label>
                    <div />
                    <label className="block">
                        <span className="mb-1.5 block text-sm font-medium text-ink">New password (optional)</span>
                        <input type="password" value={form.data.password} onChange={(e) => form.setData('password', e.target.value)} className={inputClass} />
                        {form.errors.password ? <p className="mt-1 text-xs text-red-600">{form.errors.password}</p> : null}
                    </label>
                    <label className="block">
                        <span className="mb-1.5 block text-sm font-medium text-ink">Confirm password</span>
                        <input type="password" value={form.data.password_confirmation} onChange={(e) => form.setData('password_confirmation', e.target.value)} className={inputClass} />
                        {form.errors.password_confirmation ? <p className="mt-1 text-xs text-red-600">{form.errors.password_confirmation}</p> : null}
                    </label>
                </div>

                <div className="flex items-center gap-3">
                    <button type="submit" disabled={form.processing} className={btnPrimary}>
                        {form.processing ? 'Saving…' : 'Save changes'}
                    </button>
                    <Link href={clientsIndex().url} className={btnSecondary}>Cancel</Link>
                </div>
            </form>
        </>
    );
}

EditClient.layout = (page: ReactNode) => <AdminLayout title="Edit client">{page}</AdminLayout>;

export default EditClient;
