'use client';

import { useTranslations } from 'next-intl';

export function ShmeisaniMap() {
  const t = useTranslations('home');

  return (
    <div className="border-hairline bg-surface overflow-hidden rounded-[14px] border">
      <svg
        viewBox="0 0 640 360"
        className="block h-auto w-full"
        role="img"
        aria-label={t('addressDetail')}
      >
        <rect width="640" height="360" fill="#F2F4EF" />

        {/* City architectural blocks */}
        <rect x="44" y="42" width="160" height="90" rx="8" fill="#E6EAE2" />
        <rect x="242" y="42" width="175" height="90" rx="8" fill="#E6EAE2" />
        <rect x="456" y="42" width="140" height="120" rx="8" fill="#E6EAE2" />
        <rect x="44" y="182" width="160" height="128" rx="8" fill="#E6EAE2" />
        <rect x="242" y="182" width="175" height="128" rx="8" fill="#E6EAE2" />
        <rect x="456" y="200" width="140" height="110" rx="8" fill="#E6EAE2" />

        {/* Main streets */}
        <path d="M0 156 H640" stroke="#FFFFFF" strokeWidth="22" />
        <path d="M0 156 H640" stroke="#D7DDD3" strokeWidth="1" strokeDasharray="6 6" />

        <path d="M222 0 V360" stroke="#FFFFFF" strokeWidth="18" />
        <path d="M436 0 V360" stroke="#FFFFFF" strokeWidth="16" />

        {/* Shmeisani / Al-Dakhiliyah roundabout */}
        <circle cx="436" cy="156" r="24" fill="#FAF9F6" stroke="#C5CEC2" strokeWidth="3" />
        <circle cx="436" cy="156" r="9" fill="#1B5E4A" opacity="0.2" />

        {/* Patient Parking lot */}
        <rect
          x="248"
          y="204"
          width="152"
          height="44"
          rx="6"
          fill="#E7F1EC"
          stroke="#1B5E4A"
          strokeWidth="1.2"
        />
        <text x="324" y="230" textAnchor="middle" fill="#144838" fontSize="11.5" fontWeight="600">
          P • {t('mapLandmarkParking')}
        </text>

        {/* Clinic Building 42 Marker */}
        <g transform="translate(310, 108)">
          <line x1="0" y1="6" x2="0" y2="24" stroke="#1B5E4A" strokeWidth="2.5" />
          <rect
            x="-118"
            y="-38"
            width="236"
            height="44"
            rx="10"
            fill="#1B5E4A"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          <text x="0" y="-12" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="600">
            {t('mapLandmarkClinic')}
          </text>
          <circle cx="0" cy="24" r="9" fill="#1B5E4A" />
          <circle cx="0" cy="24" r="4" fill="#FFFFFF" />
        </g>

        {/* Street & landmark labels */}
        <text x="120" y="160" textAnchor="middle" fill="#4A5953" fontSize="11" fontWeight="500">
          {t('mapLandmarkStreet')}
        </text>
        <text x="530" y="160" textAnchor="middle" fill="#4A5953" fontSize="11" fontWeight="500">
          {t('mapLandmarkQueenNoor')}
        </text>
        <text x="436" y="196" textAnchor="middle" fill="#14231E" fontSize="11" fontWeight="600">
          {t('mapLandmarkCircle')}
        </text>
      </svg>
    </div>
  );
}
