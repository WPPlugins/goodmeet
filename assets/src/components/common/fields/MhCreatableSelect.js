import React from 'react';
import CreatableSelect from 'react-select/creatable';
import { useGoodmeetAdmin } from '../../../App/GoodmeetAdminContext';
import { select2Styles, isValidEmail } from '../../../Helpers';
const { __ } = wp.i18n;

const MhCreatableSelect = ({
	label,
	description,
	value = [],
	onChange,
	name,
	placeholder,
	disabled,
	isLocked,
}) => {
	const { openProModal } = useGoodmeetAdmin();

	const optionObjects = (Array.isArray(value) ? value : [])
		.filter(Boolean)
		.map((v) => ({ value: v, label: v }));

	const handleChange = (selected) => {
		if (disabled) {
			return;
		}
		const out = (Array.isArray(selected) ? selected : [])
			.map((opt) => (opt && opt.value ? opt.value : ''))
			.map((s) => s.trim().toLowerCase())
			.filter((s) => isValidEmail(s));
		onChange(name, Array.from(new Set(out)));
	};

	const isValidNewOption = (input) => {
		if (!input) return false;
		return isValidEmail(input.trim());
	};

	return (
		<div className="goodmeet-form-group">
			<label>
				{label}
				{description && <small className="description">{description}</small>}
			</label>
			<div className="input-wrapper">
				<div className={`goodmeet-select2-wrapper ${disabled ? 'disabled' : ''}`}>
					<CreatableSelect
						isMulti
						placeholder={placeholder || __('Type an email and press Enter…', 'goodmeet')}
						value={optionObjects}
						onChange={handleChange}
						isValidNewOption={isValidNewOption}
						formatCreateLabel={(input) => `${__('Add', 'goodmeet')} "${input}"`}
						styles={select2Styles()}
						isDisabled={disabled}
						classNamePrefix="goodmeet-select2"
						className={disabled ? 'goodmeet-select2-field goodmeet_locked' : 'goodmeet-select2-field'}
					/>
					{disabled && (
						<div className="goodmeet-disabled" onClick={openProModal}></div>
					)}
					{isLocked && (
						<span className="goodmeet-pi-tag select-pro" onClick={openProModal}>
							{__('Pro', 'goodmeet')}
						</span>
					)}
				</div>
			</div>
		</div>
	);
};

export default MhCreatableSelect;
