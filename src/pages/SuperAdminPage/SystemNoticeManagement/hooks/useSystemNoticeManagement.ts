import { useState, useEffect, useCallback, useMemo } from "react";
import APIService from "../../../../services/APIService";
import type {
	SystemNotice,
	SystemNoticeFormData,
	NoticeStatusFilter,
	NoticeFormErrors,
	FeedbackMessage,
} from "../types";

const INITIAL_FORM_DATA: SystemNoticeFormData = {
	title: "",
	content: "",
	priority: 0,
	active: true,
};

function normalizeNotice(raw: any): SystemNotice {
	return {
		id: Number(raw.id),
		title: typeof raw.title === "string" ? raw.title : "",
		content: typeof raw.content === "string" ? raw.content : "",
		priority: typeof raw.priority === "number" ? raw.priority : 0,
		active:
			typeof raw.active === "boolean"
				? raw.active
				: Boolean(raw.isActive ?? false),
		isNew: Boolean(raw.isNew ?? raw.new ?? false),
		createdByName: raw.createdByName ?? null,
		createdAt: raw.createdAt ?? "",
		updatedAt: raw.updatedAt ?? null,
	};
}

function getErrorMessage(error: unknown, fallback: string): string {
	if (error instanceof Error && error.message) {
		return error.message;
	}
	return fallback;
}

export function useSystemNoticeManagement() {
	const [notices, setNotices] = useState<SystemNotice[]>([]);
	const [loading, setLoading] = useState(true);
	const [loadError, setLoadError] = useState<string | null>(null);
	const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);

	// 검색 / 상태 필터
	const [searchQuery, setSearchQuery] = useState("");
	const [statusFilter, setStatusFilter] = useState<NoticeStatusFilter>("ALL");

	// 작성 / 수정 모달
	const [isFormModalOpen, setIsFormModalOpen] = useState(false);
	const [editingNotice, setEditingNotice] = useState<SystemNotice | null>(null);
	const [formData, setFormData] =
		useState<SystemNoticeFormData>(INITIAL_FORM_DATA);
	const [formErrors, setFormErrors] = useState<NoticeFormErrors>({});
	const [modalError, setModalError] = useState<string | null>(null);
	const [submitting, setSubmitting] = useState(false);

	// 상세 미리보기 / 삭제 확인 모달
	const [previewNotice, setPreviewNotice] = useState<SystemNotice | null>(null);
	const [deleteTarget, setDeleteTarget] = useState<SystemNotice | null>(null);
	const [deleting, setDeleting] = useState(false);
	const [togglingId, setTogglingId] = useState<number | null>(null);

	const fetchNotices = useCallback(async () => {
		try {
			setLoading(true);
			setLoadError(null);
			const response = await APIService.getAllSystemNotices();
			const rawList = Array.isArray(response)
				? response
				: Array.isArray(response?.data)
					? response.data
					: [];
			setNotices(rawList.map(normalizeNotice));
		} catch (error) {
			console.error("시스템 공지 조회 실패:", error);
			setLoadError(
				getErrorMessage(error, "시스템 공지사항을 불러오지 못했습니다."),
			);
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		fetchNotices();
	}, [fetchNotices]);

	const stats = useMemo(() => {
		const total = notices.length;
		const activeCount = notices.filter((n) => n.active).length;
		const inactiveCount = total - activeCount;
		const importantCount = notices.filter((n) => n.priority > 0).length;
		return { total, activeCount, inactiveCount, importantCount };
	}, [notices]);

	const filteredNotices = useMemo(() => {
		const q = searchQuery.trim().toLowerCase();
		return notices.filter((notice) => {
			if (statusFilter === "ACTIVE" && !notice.active) return false;
			if (statusFilter === "INACTIVE" && notice.active) return false;
			if (!q) return true;
			const titleMatch = notice.title.toLowerCase().includes(q);
			const contentMatch = notice.content.toLowerCase().includes(q);
			const authorMatch = (notice.createdByName || "")
				.toLowerCase()
				.includes(q);
			return titleMatch || contentMatch || authorMatch;
		});
	}, [notices, searchQuery, statusFilter]);

	const openCreateModal = useCallback(() => {
		setEditingNotice(null);
		setFormData(INITIAL_FORM_DATA);
		setFormErrors({});
		setModalError(null);
		setIsFormModalOpen(true);
	}, []);

	const openEditModal = useCallback((notice: SystemNotice) => {
		setPreviewNotice(null);
		setEditingNotice(notice);
		setFormData({
			title: notice.title,
			content: notice.content,
			priority: notice.priority,
			active: notice.active,
		});
		setFormErrors({});
		setModalError(null);
		setIsFormModalOpen(true);
	}, []);

	const closeFormModal = useCallback(() => {
		setIsFormModalOpen(false);
		setEditingNotice(null);
		setFormErrors({});
		setModalError(null);
	}, []);

	const validateField = useCallback(
		(field: keyof NoticeFormErrors, value: string): string | undefined => {
			if (field === "title") {
				if (!value.trim()) return "제목을 입력해주세요.";
				if (value.trim().length > 200)
					return "제목은 200자 이내로 입력해주세요.";
			}
			if (field === "content") {
				if (!value.trim()) return "내용을 입력해주세요.";
			}
			return undefined;
		},
		[],
	);

	const handleFieldChange = useCallback(
		<K extends keyof SystemNoticeFormData>(
			field: K,
			value: SystemNoticeFormData[K],
		) => {
			setFormData((prev) => ({ ...prev, [field]: value }));
			if (field === "title" || field === "content") {
				const errorField: keyof NoticeFormErrors = field;
				setFormErrors((prev) => {
					if (!prev[errorField]) return prev;
					const nextError = validateField(errorField, String(value));
					return { ...prev, [errorField]: nextError };
				});
			}
			setModalError(null);
		},
		[validateField],
	);

	const handleFieldBlur = useCallback(
		(field: keyof NoticeFormErrors) => {
			const value = formData[field];
			const error = validateField(field, value);
			setFormErrors((prev) => ({ ...prev, [field]: error }));
		},
		[formData, validateField],
	);

	const handleSubmitForm = useCallback(async (): Promise<
		"title" | "content" | null
	> => {
		const titleError = validateField("title", formData.title);
		const contentError = validateField("content", formData.content);
		if (titleError || contentError) {
			setFormErrors({ title: titleError, content: contentError });
			return titleError ? "title" : "content";
		}

		try {
			setSubmitting(true);
			setModalError(null);

			const payload = {
				title: formData.title.trim(),
				content: formData.content.trim(),
				priority: formData.priority,
				active: formData.active,
			};

			if (editingNotice) {
				await APIService.updateSystemNotice(editingNotice.id, payload);
				setFeedback({
					type: "success",
					text: "시스템 공지사항이 수정되었습니다.",
				});
			} else {
				await APIService.createSystemNotice(payload);
				setFeedback({
					type: "success",
					text: "새 시스템 공지사항이 등록되었습니다.",
				});
			}

			setIsFormModalOpen(false);
			setEditingNotice(null);
			setFormData(INITIAL_FORM_DATA);
			setFormErrors({});
			await fetchNotices();
			return null;
		} catch (error) {
			console.error("시스템 공지 저장 실패:", error);
			setModalError(
				getErrorMessage(
					error,
					editingNotice
						? "공지사항 수정에 실패했습니다."
						: "공지사항 생성에 실패했습니다.",
				),
			);
			return null;
		} finally {
			setSubmitting(false);
		}
	}, [editingNotice, fetchNotices, formData, validateField]);

	const handleToggleActive = useCallback(
		async (notice: SystemNotice) => {
			const nextActive = !notice.active;
			try {
				setTogglingId(notice.id);
				await APIService.toggleSystemNoticeActive(notice.id, nextActive);
				setNotices((prev) =>
					prev.map((item) =>
						item.id === notice.id ? { ...item, active: nextActive } : item,
					),
				);
				setPreviewNotice((prev) =>
					prev && prev.id === notice.id ? { ...prev, active: nextActive } : prev,
				);
				setFeedback({
					type: "success",
					text: nextActive
						? `"${notice.title}" 공지가 활성화되었습니다.`
						: `"${notice.title}" 공지가 비활성화되었습니다.`,
				});
			} catch (error) {
				console.error("상태 변경 실패:", error);
				setFeedback({
					type: "error",
					text: getErrorMessage(error, "노출 상태 변경에 실패했습니다."),
				});
			} finally {
				setTogglingId(null);
			}
		},
		[],
	);

	const confirmDelete = useCallback(async () => {
		if (!deleteTarget) return;
		try {
			setDeleting(true);
			await APIService.deleteSystemNotice(deleteTarget.id);
			const deletedTitle = deleteTarget.title;
			setDeleteTarget(null);
			setPreviewNotice((prev) =>
				prev && prev.id === deleteTarget.id ? null : prev,
			);
			setFeedback({
				type: "success",
				text: `"${deletedTitle}" 공지가 삭제되었습니다.`,
			});
			await fetchNotices();
		} catch (error) {
			console.error("삭제 실패:", error);
			setFeedback({
				type: "error",
				text: getErrorMessage(error, "공지사항 삭제에 실패했습니다."),
			});
			setDeleteTarget(null);
		} finally {
			setDeleting(false);
		}
	}, [deleteTarget, fetchNotices]);

	const clearFeedback = useCallback(() => setFeedback(null), []);

	return {
		notices,
		filteredNotices,
		stats,
		loading,
		loadError,
		feedback,
		clearFeedback,
		searchQuery,
		setSearchQuery,
		statusFilter,
		setStatusFilter,
		isFormModalOpen,
		editingNotice,
		formData,
		formErrors,
		modalError,
		submitting,
		previewNotice,
		setPreviewNotice,
		deleteTarget,
		setDeleteTarget,
		deleting,
		togglingId,
		fetchNotices,
		openCreateModal,
		openEditModal,
		closeFormModal,
		handleFieldChange,
		handleFieldBlur,
		handleSubmitForm,
		handleToggleActive,
		confirmDelete,
	};
}

export type SystemNoticeManagementHookReturn = ReturnType<
	typeof useSystemNoticeManagement
>;
