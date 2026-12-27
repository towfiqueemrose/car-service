import type { ReactNode, SVGProps } from 'react';

export type IconProps = SVGProps<SVGSVGElement>;

function Base({ children, ...props }: IconProps & { children: ReactNode }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            {...props}
        >
            {children}
        </svg>
    );
}

export function WrenchIcon(props: IconProps) {
    return (
        <Base {...props}>
            <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
        </Base>
    );
}

export function OilIcon(props: IconProps) {
    return (
        <Base {...props}>
            <path d="M12 3.2c3.1 3.4 6 6.9 6 10.3a6 6 0 0 1-12 0c0-3.4 2.9-6.9 6-10.3Z" />
            <path d="M9.3 14.2a2.8 2.8 0 0 0 2.7 3.3" />
        </Base>
    );
}

export function DiagnosticsIcon(props: IconProps) {
    return (
        <Base {...props}>
            <path d="M4.2 17.5a8.5 8.5 0 1 1 15.6 0" />
            <path d="m12 17 4.2-6.4" />
            <circle cx="12" cy="17" r="1.2" fill="currentColor" stroke="none" />
            <path d="M12 5.5v1.2M5.8 8l.9.9M18.2 8l-.9.9" />
        </Base>
    );
}

export function GearIcon(props: IconProps) {
    return (
        <Base {...props}>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
            <circle cx="12" cy="12" r="3" />
        </Base>
    );
}

export function SparkleIcon(props: IconProps) {
    return (
        <Base {...props}>
            <path d="M12 3.2 13.9 8.6 19.3 10.5 13.9 12.4 12 17.8 10.1 12.4 4.7 10.5 10.1 8.6 12 3.2Z" />
            <path d="M18.6 15.2 19.5 17.6 21.9 18.5 19.5 19.4 18.6 21.8 17.7 19.4 15.3 18.5 17.7 17.6 18.6 15.2Z" />
        </Base>
    );
}

export function BrakeIcon(props: IconProps) {
    return (
        <Base {...props}>
            <circle cx="12" cy="12" r="8.8" />
            <circle cx="12" cy="12" r="6" strokeDasharray="1.6 2.6" />
            <circle cx="12" cy="12" r="2.6" />
        </Base>
    );
}

export function TireIcon(props: IconProps) {
    return (
        <Base {...props}>
            <circle cx="12" cy="12" r="9" />
            <circle cx="12" cy="12" r="3.4" />
            <path d="M12 3v3.6M12 17.4V21M3 12h3.6M17.4 12H21M5.6 5.6l2.6 2.6M15.8 15.8l2.6 2.6M18.4 5.6l-2.6 2.6M8.2 15.8l-2.6 2.6" />
        </Base>
    );
}

export function ShieldIcon(props: IconProps) {
    return (
        <Base {...props}>
            <path d="M12 3 19 6v5.2c0 4.5-2.9 8.3-7 9.8-4.1-1.5-7-5.3-7-9.8V6l7-3Z" />
            <path d="m9 12 2.1 2.1L15.2 10" />
        </Base>
    );
}

export function CarIcon(props: IconProps) {
    return (
        <Base {...props}>
            <path d="M3.5 14.5v-1.6c0-.4.1-.9.4-1.2l1.9-3.6c.4-.7 1.1-1.1 1.9-1.1h8.6c.8 0 1.5.4 1.9 1.1l1.9 3.6c.3.3.4.8.4 1.2v1.6a1 1 0 0 1-1 1h-.9a1 1 0 0 1-1-1H6.4a1 1 0 0 1-1 1h-.9a1 1 0 0 1-1-1Z" />
            <path d="M5.8 11.5h12.4" />
            <circle cx="7.6" cy="16.7" r="1.6" />
            <circle cx="16.4" cy="16.7" r="1.6" />
        </Base>
    );
}

export function CheckIcon(props: IconProps) {
    return (
        <Base {...props}>
            <path d="m5 12.5 4.4 4.4L19 7.4" />
        </Base>
    );
}

export function ArrowRightIcon(props: IconProps) {
    return (
        <Base {...props}>
            <path d="M4 12h15.5M13.5 6l6 6-6 6" />
        </Base>
    );
}

export function ArrowUpRightIcon(props: IconProps) {
    return (
        <Base {...props}>
            <path d="M7 17 17 7M8.5 7H17v8.5" />
        </Base>
    );
}

export function ArrowDownIcon(props: IconProps) {
    return (
        <Base {...props}>
            <path d="M12 4.5v15M6 13.5l6 6 6-6" />
        </Base>
    );
}

export function PhoneIcon(props: IconProps) {
    return (
        <Base {...props}>
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
        </Base>
    );
}

export function MailIcon(props: IconProps) {
    return (
        <Base {...props}>
            <rect x="3" y="5" width="18" height="14" />
            <path d="m3.5 7 8.5 6 8.5-6" />
        </Base>
    );
}

export function PinIcon(props: IconProps) {
    return (
        <Base {...props}>
            <path d="M12 21s7-6.1 7-11.5A7 7 0 0 0 5 9.5C5 14.9 12 21 12 21Z" />
            <circle cx="12" cy="9.5" r="2.5" />
        </Base>
    );
}

export function ClockIcon(props: IconProps) {
    return (
        <Base {...props}>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5.2l3.4 2" />
        </Base>
    );
}

export function CalendarIcon(props: IconProps) {
    return (
        <Base {...props}>
            <rect x="3.5" y="5" width="17" height="15" rx="1.5" />
            <path d="M3.5 10h17M8 3.5V7M16 3.5V7" />
        </Base>
    );
}

export function MenuIcon(props: IconProps) {
    return (
        <Base {...props}>
            <path d="M4 7h16M4 12h16M4 17h16" />
        </Base>
    );
}

export function CloseIcon(props: IconProps) {
    return (
        <Base {...props}>
            <path d="M6 6l12 12M18 6 6 18" />
        </Base>
    );
}

export function MoreHorizontalIcon(props: IconProps) {
    return (
        <Base {...props}>
            <circle cx="5" cy="12" r="1.4" fill="currentColor" stroke="none" />
            <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
            <circle cx="19" cy="12" r="1.4" fill="currentColor" stroke="none" />
        </Base>
    );
}

export function GlobeIcon(props: IconProps) {
    return (
        <Base {...props}>
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18" />
            <path d="M12 3c2.4 2.6 3.7 5.6 3.7 9s-1.3 6.4-3.7 9c-2.4-2.6-3.7-5.6-3.7-9S9.6 5.6 12 3Z" />
        </Base>
    );
}

export function StarIcon(props: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
            {...props}
        >
            <path d="m12 3.4 2.65 5.37 5.93.86-4.29 4.18 1.01 5.9L12 16.93 6.7 19.71l1.01-5.9L3.42 9.63l5.93-.86L12 3.4Z" />
        </svg>
    );
}

export function ChevronDownIcon(props: IconProps) {
    return (
        <Base {...props}>
            <path d="m6 9 6 6 6-6" />
        </Base>
    );
}

export function BoltIcon(props: IconProps) {
    return (
        <Base {...props}>
            <path d="M13 2.5 4.8 13.6h6.2l-1 7.9 8.2-11.1h-6.2l1-7.9Z" />
        </Base>
    );
}

export function AwardIcon(props: IconProps) {
    return (
        <Base {...props}>
            <circle cx="12" cy="9" r="6" />
            <path d="m8.6 14.2-1.6 7 5-2.7 5 2.7-1.6-7" />
        </Base>
    );
}

export function CopyIcon(props: IconProps) {
    return (
        <Base {...props}>
            <rect x="9" y="9" width="11" height="11" />
            <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
        </Base>
    );
}

export function AlertIcon(props: IconProps) {
    return (
        <Base {...props}>
            <path d="M12 3.8 21.2 20H2.8L12 3.8Z" />
            <path d="M12 10v4.2" />
            <circle cx="12" cy="17" r="0.9" fill="currentColor" stroke="none" />
        </Base>
    );
}

export function FileTextIcon(props: IconProps) {
    return (
        <Base {...props}>
            <path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8l-5-5Z" />
            <path d="M14 3v5h5M8.5 12.5h7M8.5 16h5" />
        </Base>
    );
}

export function ArrowLeftIcon(props: IconProps) {
    return (
        <Base {...props}>
            <path d="M20 12H4.5M10.5 6l-6 6 6 6" />
        </Base>
    );
}

export function RotateCcwIcon(props: IconProps) {
    return (
        <Base {...props}>
            <path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.3" />
            <path d="M3.5 3.6v4.7h4.7" />
        </Base>
    );
}

export function CartIcon(props: IconProps) {
    return (
        <Base {...props}>
            <path d="M5.5 8h13l1 12.5h-15L5.5 8Z" />
            <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
        </Base>
    );
}

export function HeartIcon(props: IconProps) {
    return (
        <Base {...props}>
            <path d="M12 20.3s-7.3-4.5-7.3-9.7A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.3 3c0 5.2-7.3 9.7-7.3 9.7Z" />
        </Base>
    );
}

export function PlusIcon(props: IconProps) {
    return (
        <Base {...props}>
            <path d="M12 5v14M5 12h14" />
        </Base>
    );
}

export function MinusIcon(props: IconProps) {
    return (
        <Base {...props}>
            <path d="M5 12h14" />
        </Base>
    );
}

export function ZoomInIcon(props: IconProps) {
    return (
        <Base {...props}>
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.6-3.6M8.2 11h5.6M11 8.2v5.6" />
        </Base>
    );
}

export function TruckIcon(props: IconProps) {
    return (
        <Base {...props}>
            <path d="M3 6.5h11v9.5H3zM14 9.5h3.8L21 13v3h-7z" />
            <circle cx="7" cy="17.5" r="1.7" />
            <circle cx="17" cy="17.5" r="1.7" />
        </Base>
    );
}

export function ChevronLeftIcon(props: IconProps) {
    return (
        <Base {...props}>
            <path d="m14.5 6-6 6 6 6" />
        </Base>
    );
}

export function ChevronRightIcon(props: IconProps) {
    return (
        <Base {...props}>
            <path d="m9.5 6 6 6-6 6" />
        </Base>
    );
}

export function CreditCardIcon(props: IconProps) {
    return (
        <Base {...props}>
            <rect x="2.5" y="5" width="19" height="14" rx="2" />
            <path d="M2.5 10h19M6.5 15h4" />
        </Base>
    );
}

export function UploadIcon(props: IconProps) {
    return (
        <Base {...props}>
            <path d="M12 15V4M8 7.5 12 3.5l4 4M4.5 15v3A1.5 1.5 0 0 0 6 19.5h12a1.5 1.5 0 0 0 1.5-1.5v-3" />
        </Base>
    );
}

export function UserIcon(props: IconProps) {
    return (
        <Base {...props}>
            <circle cx="12" cy="8" r="3.6" />
            <path d="M4.8 20c.7-3.5 3.5-5.5 7.2-5.5s6.5 2 7.2 5.5" />
        </Base>
    );
}

export function LockIcon(props: IconProps) {
    return (
        <Base {...props}>
            <rect x="4.5" y="10.5" width="15" height="9.5" rx="1.5" />
            <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.3v2.2" />
        </Base>
    );
}

export function EyeIcon(props: IconProps) {
    return (
        <Base {...props}>
            <path d="M2.5 12s4-7.5 9.5-7.5S21.5 12 21.5 12 17.5 19.5 12 19.5 2.5 12 2.5 12Z" />
            <circle cx="12" cy="12" r="3" />
        </Base>
    );
}

export function EyeOffIcon(props: IconProps) {
    return (
        <Base {...props}>
            <path d="M3 3l18 18" />
            <path d="M10.6 5.9A9.6 9.6 0 0 1 12 5.8c5.5 0 9.5 6.2 9.5 6.2a17 17 0 0 1-3.2 3.9M6.4 7A16.6 16.6 0 0 0 2.5 12s4 6.2 9.5 6.2a9 9 0 0 0 3.6-.7M9.9 9.9a3 3 0 0 0 4.2 4.2" />
        </Base>
    );
}

export function FacebookIcon(props: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
            {...props}
        >
            <path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.4V4.9c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H8v3h2.3v7h3.2Z" />
        </svg>
    );
}

export function InstagramIcon(props: IconProps) {
    return (
        <Base {...props}>
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle
                cx="17.2"
                cy="6.8"
                r="1.1"
                fill="currentColor"
                stroke="none"
            />
        </Base>
    );
}

export function YoutubeIcon(props: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
            {...props}
        >
            <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9A28 28 0 0 0 2 12a28 28 0 0 0 .4 4.8 2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9A28 28 0 0 0 22 12a28 28 0 0 0-.4-4.8ZM10 15.2V8.8l5.2 3.2-5.2 3.2Z" />
        </svg>
    );
}

export function ChatIcon(props: IconProps) {
    return (
        <Base {...props}>
            <path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L4 20l1.2-4.4A8.4 8.4 0 1 1 21 11.5Z" />
        </Base>
    );
}

export const iconMap = {
    wrench: WrenchIcon,
    oil: OilIcon,
    diagnostics: DiagnosticsIcon,
    gear: GearIcon,
    sparkle: SparkleIcon,
    brake: BrakeIcon,
    tire: TireIcon,
    shield: ShieldIcon,
    car: CarIcon,
    bolt: BoltIcon,
    award: AwardIcon,
    file: FileTextIcon,
    clock: ClockIcon,
} as const;

export type IconName = keyof typeof iconMap;
