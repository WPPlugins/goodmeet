const { __ } = wp.i18n;
import { useGoodmeetAdmin } from "../../../App/GoodmeetAdminContext";
import { langString } from "../../../Helpers";
import MhHint from "../MhHint";
import MhProBadge from '../MhProBadge';

const MhSwitcher = ({ label, description, hint, checked, onChange, name, disabled, isLocked, isUpcomming = false, isNew = false }) => {
	const { openProModal } = useGoodmeetAdmin();

	/*
	 * A locked row is one target, not a badge you have to hit.
	 *
	 * The switch cannot be the way in - it is `disabled`, and a disabled
	 * control swallows the click without firing anything - so aiming at it did
	 * nothing at all. The row carries the press instead: the name, the
	 * description, the dead switch and the badge all open the same dialog.
	 *
	 * Keyboard users are already served by the badge, which is a real button in
	 * the tab order; this only adds reach for a pointer, so it is a plain
	 * handler rather than a fake button on a div.
	 */
	const lockedRowProps = isLocked
		? { onClick: openProModal, className: 'gmt-form-group is-locked' }
		: { className: 'gmt-form-group' };

	return (
		<div { ...lockedRowProps }>
			{ /*
			  * The row's text names the switch through aria-labelledby. The label
			  * cannot simply wrap or point at the input: it also holds the hint
			  * button, and the input's own label is the empty visual track. Without
			  * this the switch was announced as a bare "checkbox".
			  */ }
			<label>
				<span id={ `${ name }-label` }>{label}</span>
				{hint && <MhHint text={hint} />}
				{description && <small id={ `${ name }-desc` } className="description">{description}</small>}
			</label>
			<div className="input-wrapper">
				<div className={`gmt-switch-field ${disabled ? 'disabled' : ''}`}>
					<input
						type="checkbox"
						id={name}
						aria-labelledby={ `${ name }-label` }
						aria-describedby={ description ? `${ name }-desc` : undefined }
						checked={checked}
						onChange={() => onChange(name, !checked)}
						disabled={disabled}
					/>
					<label htmlFor={name} className={`${isLocked ? 'gmt-locked' : ''}`}  {...(disabled && !isUpcomming && { onClick: openProModal })}></label>

					{isLocked ? <MhProBadge onClick={openProModal} /> : ''}
					{isUpcomming ? (<span className="gmt-upcomming-tag">{langString('upcoming') || 'Upcoming'}</span>) : ''}
					{isNew ? (<span className="gmt-new-tag">{langString('new')}</span>) : ''}

				</div>
			</div>
		</div>
	);
};

export default MhSwitcher;
