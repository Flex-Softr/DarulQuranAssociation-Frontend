'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Container from '../../components/layout/Container';
import { getClientToken } from '../../lib/tokenUtils';
import { getCurrentUserProfile, updateMe } from '../../services/Users/me';
import { getMyDonations } from '../../services/donations';
import type { User } from '../../services/Users';
import UserInfo from '../../components/profile/UserInfo';
import DonationsTable from '../../components/profile/DonationsTable';
import PasswordForms from '../../components/profile/PasswordForms';
import ConfirmUpdateModal from '../../components/profile/ConfirmUpdateModal';
import { useI18n } from '../../components/i18n/LanguageProvider';
import { toast } from 'sonner';
import Button from '../../components/ui/Button';

type TabKey = 'info' | 'donations' | 'password';
type ConfirmationStep = { field: 'email' | 'phone'; currentValue: string; newValue: string };

export default function ProfilePage(): React.ReactElement {
	const { t } = useI18n();
	const [active, setActive] = useState<TabKey>('info');
	const [user, setUser] = useState<User | null>(null);
	const [loading, setLoading] = useState<boolean>(true);
	const [error, setError] = useState<string | null>(null);
	const [donations, setDonations] = useState<any[]>([]);
	const [donationsLoading, setDonationsLoading] = useState<boolean>(false);
	const [formData, setFormData] = useState({
		fullName: '',
		email: '',
		phone: '',
	});
	const [updating, setUpdating] = useState<boolean>(false);
	const [confirmation, setConfirmation] = useState<{ steps: ConfirmationStep[]; pendingUpdate: Record<string, string> } | null>(null);

	const isAuthed = useMemo(() => !!getClientToken(), []);

	useEffect(() => {
		let mounted = true;
		if (!isAuthed) {
			setLoading(false);
			setError(t('youNeedToLogin'));
			return;
		}
		(async () => {
			try {
				const res = await getCurrentUserProfile();
				if (!mounted) return;
				if (res.success && res.data) {
					setUser(res.data);
					setFormData({
						fullName: res.data.fullName || '',
						email: res.data.email || '',
						phone: res.data.phone || '',
					});
				} else {
					setError(res.message || t('failedToLoadProfile'));
				}
			} catch (e) {
				setError(t('failedToLoadProfile'));
			} finally {
				if (mounted) setLoading(false);
			}
		})();
		return () => {
			mounted = false;
		};
	}, [isAuthed, t]);

	useEffect(() => {
		let mounted = true;
		if (active !== 'donations' || !isAuthed) return;
		setDonationsLoading(true);
		(async () => {
			try {
				const res = await getMyDonations();
				if (!mounted) return;
				if (res.success) {
					setDonations(res.data || []);
				}
			} finally {
				if (mounted) setDonationsLoading(false);
			}
		})();
		return () => {
			mounted = false;
		};
	}, [active, isAuthed]);

	const handleFieldChange = (field: string, value: string) => {
		setFormData((prev) => ({
			...prev,
			[field]: value,
		}));
	};

	const handleUpdateProfile = async (updateData: Record<string, string>) => {
		setUpdating(true);
		try {
			const response = await updateMe(updateData);
			if (response.success) {
				toast.success(response.message || t('profileUpdatedSuccessfully') || 'Profile updated successfully');
				if (response.data) {
					setUser(response.data);
					setFormData({
						fullName: response.data.fullName || '',
						email: response.data.email || '',
						phone: response.data.phone || '',
					});
				}
			} else {
				toast.error(response.message || t('failedToUpdateProfile') || 'Failed to update profile');
			}
		} catch (error) {
			toast.error(t('failedToUpdateProfile') || 'Failed to update profile');
		} finally {
			setUpdating(false);
			setConfirmation(null);
		}
	};

	const handleSave = () => {
		if (!user) return;

		const updateData: Record<string, string> = {};
		const needsConfirmation: ConfirmationStep[] = [];

		// Check for changes
		if (formData.fullName !== user.fullName) {
			updateData.fullName = formData.fullName;
		}

		// Replacing an email or phone number asks first; adding one does not
		for (const field of ['email', 'phone'] as const) {
			const currentValue = user[field] || '';
			const newValue = formData[field];
			if (newValue === currentValue) continue;
			updateData[field] = newValue;
			if (currentValue) needsConfirmation.push({ field, currentValue, newValue });
		}

		if (Object.keys(updateData).length === 0) {
			toast.info(t('noChangesToSave'));
			return;
		}

		if (needsConfirmation.length > 0) {
			setConfirmation({ steps: needsConfirmation, pendingUpdate: updateData });
			return;
		}

		// No confirmation needed, proceed with update
		handleUpdateProfile(updateData);
	};

	const handleConfirmUpdate = () => {
		if (!confirmation) return;
		const [, ...steps] = confirmation.steps;
		if (steps.length > 0) setConfirmation({ ...confirmation, steps });
		else handleUpdateProfile(confirmation.pendingUpdate);
	};

	const handleReset = () => {
		if (user) {
			setFormData({
				fullName: user.fullName || '',
				email: user.email || '',
				phone: user.phone || '',
			});
		}
	};

	return (
		<div className="py-10">
			<Container>
				<h1 className="text-2xl font-semibold mb-6">{t('myProfile')}</h1>

				<div className="mb-6 overflow-x-auto">
					<div className="inline-flex rounded-lg border border-gray-200 bg-white">
						<button
							className={`px-4 py-2 text-sm rounded-l-lg ${active === 'info' ? 'bg-brand text-white' : 'hover:bg-gray-50'}`}
							onClick={() => setActive('info')}
						>
							{t('info')}
						</button>
						<button
							className={`px-4 py-2 text-sm ${active === 'donations' ? 'bg-brand text-white' : 'hover:bg-gray-50'}`}
							onClick={() => setActive('donations')}
						>
							{t('donations')}
						</button>
						<button
							className={`px-4 py-2 text-sm ${active === 'password' ? 'bg-brand text-white' : 'hover:bg-gray-50'}`}
							onClick={() => setActive('password')}
						>
							{t('updatePassword')}
						</button>
						
					</div>
				</div>

				{loading ? (
					<p>{t('loading')}</p>
				) : error ? (
					<div className="rounded-md border border-red-200 bg-red-50 p-4 text-red-700">{error}</div>
				) : (
					<>
						{active === 'info' && user && (
							<div className="space-y-6">
								<UserInfo 
									user={user} 
									formData={formData}
									onChange={handleFieldChange}
									loading={updating}
								/>
								<div className="flex justify-end gap-3">
									<Button 
										variant="secondary" 
										onClick={handleReset}
										disabled={updating}
									>
										{t('reset') || 'Reset'}
									</Button>
									<Button 
										onClick={handleSave}
										disabled={updating}
									>
										{updating ? (t('saving') || 'Saving...') : (t('saveChanges') || 'Save Changes')}
									</Button>
								</div>
							</div>
						)}
						{active === 'donations' && (
							<DonationsTable loading={donationsLoading} donations={donations} />
						)}
						{active === 'password' && <PasswordForms mode="change" />}
					</>
				)}
				{confirmation && (
					<ConfirmUpdateModal
						key={confirmation.steps[0].field}
						isOpen
						{...confirmation.steps[0]}
						onConfirm={handleConfirmUpdate}
						onCancel={() => setConfirmation(null)}
					/>
				)}
			</Container>
		</div>
	);
}


