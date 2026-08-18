import React from 'react';
import { useGoodmeetAdmin } from '../../App/GoodmeetAdminContext';

const MODAL_KEYFRAMES = `
@keyframes goodmeet-pro-fadeIn { from{opacity:0;} to{opacity:1;} }
@keyframes goodmeet-pro-slideUp {
  from { opacity:0; transform: translateY(30px) scale(0.95); }
  to   { opacity:1; transform: translateY(0) scale(1); }
}
@keyframes goodmeet-pro-ctaPulse {
  0%{transform:scale(1);} 14%{transform:scale(1.05);} 28%{transform:scale(1);}
  42%{transform:scale(1.05);} 70%{transform:scale(1);}
}
.goodmeet-pro-cta {
  animation: goodmeet-pro-ctaPulse 2s ease-in-out infinite;
  transition: all 0.3s cubic-bezier(0.4,0,0.2,1);
  box-shadow: 0 4px 15px rgba(8,93,242,0.35), 0 2px 8px rgba(0,0,0,0.1);
}
.goodmeet-pro-cta:hover {
  animation: none;
  transform: translateY(-3px) scale(1.05);
  box-shadow: 0 8px 30px rgba(8,93,242,0.45), 0 4px 15px rgba(0,0,0,0.2);
}
`;

const ClockIcon = () => (
	<svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
		<circle cx="12" cy="12" r="9" stroke="#64748B" strokeWidth="1.8" />
		<path d="M12 7v5l3.5 2" stroke="#64748B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
	</svg>
);

const GetProModal = () => {
	const { isModalOpen, closeProModal } = useGoodmeetAdmin();

	if ( ! isModalOpen ) {
		return null;
	}

	const assetsPath = ( typeof goodmeetMeetingsData !== 'undefined' && goodmeetMeetingsData.assets_path ) || '';
	const upgradeUrl = ( typeof goodmeetMeetingsData !== 'undefined' && goodmeetMeetingsData.checkout_url ) || '#';
	const bgImage    = assetsPath ? `${assetsPath}/img/promo-bg.png` : '';

	return (
		<div
			role="dialog"
			aria-modal="true"
			aria-label="Upgrade to Pro"
			onClick={closeProModal}
			style={{
				position: 'fixed',
				inset: 0,
				zIndex: 999999,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				padding: 16,
				animation: 'goodmeet-pro-fadeIn 0.3s ease-out',
			}}
		>
			<style>{MODAL_KEYFRAMES}</style>
			<div
				style={{
					position: 'absolute',
					inset: 0,
					background: 'rgba(0,0,0,0.6)',
					backdropFilter: 'blur(4px)',
				}}
			/>
			<div
				onClick={( e ) => e.stopPropagation()}
				style={{
					width: 560,
					maxWidth: '92vw',
					maxHeight: '90vh',
					overflowY: 'auto',
					backgroundImage: bgImage ? `url(${bgImage})` : undefined,
					backgroundSize: 'cover',
					backgroundPosition: 'center',
					backgroundRepeat: 'no-repeat',
					backgroundColor: '#050a1f',
					borderRadius: 32,
					boxShadow: '0 32px 80px rgba(0,0,0,0.5)',
					animation: 'goodmeet-pro-slideUp 0.4s ease-out',
					position: 'relative',
				}}
			>
				<button
					aria-label="Close"
					onClick={closeProModal}
					onMouseEnter={( e ) => ( e.currentTarget.style.color = 'rgba(255,255,255,0.85)' )}
					onMouseLeave={( e ) => ( e.currentTarget.style.color = 'rgba(255,255,255,0.4)' )}
					style={{
						position: 'absolute',
						top: 18,
						right: 18,
						width: 32,
						height: 32,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						color: 'rgba(255,255,255,0.4)',
						background: 'rgba(255,255,255,0.06)',
						border: 'none',
						borderRadius: 999,
						cursor: 'pointer',
						zIndex: 20,
						padding: 0,
						transition: 'color 0.2s',
					}}
				>
					<svg width="16" height="16" viewBox="0 0 16 16" fill="none">
						<path d="M2 2L14 14M14 2L2 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
					</svg>
				</button>

				<div style={{ height: 148 }} />

				<div style={{ padding: '0 44px 40px', textAlign: 'center' }}>
					<h2
						style={{
							color: '#FFFFFF',
							fontSize: 26,
							fontWeight: 700,
							margin: '0 0 8px',
							lineHeight: 1.25,
							letterSpacing: '-0.02em',
						}}
					>
						Unlock All Features!
					</h2>

					<p
						style={{
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							gap: 6,
							color: '#94A3B8',
							fontSize: 13,
							margin: '0 0 32px',
							fontWeight: 500,
						}}
					>
						<ClockIcon />
						Upgrade to Pro and get access to all premium features
					</p>

					<a
						className="goodmeet-pro-cta"
						href={upgradeUrl}
						target="_blank"
						rel="noopener noreferrer"
						style={{
							display: 'inline-block',
							padding: '14px 48px',
							fontWeight: 700,
							fontSize: 16,
							borderRadius: 14,
							background: '#085DF2',
							color: '#FFFFFF',
							textDecoration: 'none',
							cursor: 'pointer',
						}}
					>
						Upgrade Now
					</a>
				</div>
			</div>
		</div>
	);
};

export default GetProModal;
