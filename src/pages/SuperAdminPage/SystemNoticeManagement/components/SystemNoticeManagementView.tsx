import { useEffect, useId, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
	FaArrowLeft,
	FaBullhorn,
	FaCheckCircle,
	FaEdit,
	FaExclamationCircle,
	FaEye,
	FaEyeSlash,
	FaPlus,
	FaSearch,
	FaStar,
	FaTimes,
	FaTrash,
} from "react-icons/fa";
import Header from "../../../../components/Layout/Header";
import LoadingSpinner from "../../../../components/UI/LoadingSpinner";
import type { SystemNoticeManagementHookReturn } from "../hooks/useSystemNoticeManagement";
import type { NoticeStatusFilter, SystemNotice } from "../types";
import * as S from "../styles";

const PRIORITY_OPTIONS = [
	{ value: 0, label: "일반", description: "기본 순서" },
	{ value: 10, label: "중요", description: "상단 우선 노출" },
	{ value: 20, label: "긴급", description: "최상단 강조" },
] as const;

const STATUS_FILTER_OPTIONS: { value: NoticeStatusFilter; label: string }[] = [
	{ value: "ALL", label: "전체" },
	{ value: "ACTIVE", label: "활성" },
	{ value: "INACTIVE", label: "비활성" },
];

function getPriorityInfo(priority: number): {
	level: "urgent" | "important" | "normal";
	label: string;
} {
	if (priority >= 20) return { level: "urgent", label: "긴급" };
	if (priority >= 10) return { level: "important", label: "중요" };
	return { level: "normal", label: "일반" };
}

function formatDate(dateStr?: string | null): string {
	if (!dateStr) return "-";
	const date = new Date(dateStr);
	if (Number.isNaN(date.getTime())) return "-";
	return date.toLocaleDateString("ko-KR", {
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
	});
}

function formatDateTime(dateStr?: string | null): string {
	if (!dateStr) return "-";
	const date = new Date(dateStr);
	if (Number.isNaN(date.getTime())) return "-";
	return date.toLocaleString("ko-KR", {
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
	});
}

function attachBackdropLightDismiss(
	dialog: HTMLDialogElement,
	onDismiss: () => void,
) {
	if ("closedBy" in HTMLDialogElement.prototype) {
		return () => {};
	}
	const isOutside = (e: PointerEvent) => {
		const rect = dialog.getBoundingClientRect();
		return (
			e.clientX < rect.left ||
			e.clientX > rect.right ||
			e.clientY < rect.top ||
			e.clientY > rect.bottom
		);
	};
	let pressedOutside = false;
	const handlePointerDown = (e: PointerEvent) => {
		pressedOutside = isOutside(e);
	};
	const handlePointerUp = (e: PointerEvent) => {
		if (pressedOutside && isOutside(e)) {
			onDismiss();
		}
		pressedOutside = false;
	};
	dialog.addEventListener("pointerdown", handlePointerDown);
	dialog.addEventListener("pointerup", handlePointerUp);
	return () => {
		dialog.removeEventListener("pointerdown", handlePointerDown);
		dialog.removeEventListener("pointerup", handlePointerUp);
	};
}

function useNativeModalDialog(
	dialogRef: React.RefObject<HTMLDialogElement>,
	open: boolean,
	onClose: () => void,
	lightDismiss = true,
) {
	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;

		if (open) {
			if (!dialog.open) {
				dialog.showModal();
			}
		} else if (dialog.open) {
			dialog.close();
		}
	}, [dialogRef, open]);

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;

		const handleClose = () => {
			dialog.returnValue = "";
			onClose();
		};
		dialog.addEventListener("close", handleClose);

		const detachFallback = lightDismiss
			? attachBackdropLightDismiss(dialog, () => dialog.close())
			: () => {};

		return () => {
			dialog.removeEventListener("close", handleClose);
			detachFallback();
		};
	}, [dialogRef, onClose, lightDismiss]);
}

export default function SystemNoticeManagementView(
	d: SystemNoticeManagementHookReturn,
) {
	const navigate = useNavigate();
	const idPrefix = useId();

	const formDialogRef = useRef<HTMLDialogElement>(null);
	const previewDialogRef = useRef<HTMLDialogElement>(null);
	const deleteDialogRef = useRef<HTMLDialogElement>(null);

	const titleInputRef = useRef<HTMLInputElement>(null);
	const contentTextareaRef = useRef<HTMLTextAreaElement>(null);

	useNativeModalDialog(formDialogRef, d.isFormModalOpen, d.closeFormModal, true);
	useNativeModalDialog(
		previewDialogRef,
		Boolean(d.previewNotice),
		() => d.setPreviewNotice(null),
		true,
	);
	useNativeModalDialog(
		deleteDialogRef,
		Boolean(d.deleteTarget),
		() => d.setDeleteTarget(null),
		true,
	);

	const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		const invalidField = await d.handleSubmitForm();
		if (invalidField === "title") {
			titleInputRef.current?.focus();
		} else if (invalidField === "content") {
			contentTextareaRef.current?.focus();
		}
	};

	const renderNoticeRow = (notice: SystemNotice) => {
		const priorityInfo = getPriorityInfo(notice.priority);
		const isToggling = d.togglingId === notice.id;
		const contentPreview = notice.content
			? notice.content.replace(/\s+/g, " ").trim()
			: "";

		return (
			<tr key={notice.id} data-inactive={!notice.active}>
				<td data-col="priority">
					<S.PriorityBadge $level={priorityInfo.level}>
						{priorityInfo.level !== "normal" && <FaStar aria-hidden="true" />}
						{priorityInfo.label}
					</S.PriorityBadge>
				</td>
				<th scope="row">
					<S.NoticeTitleButton
						type="button"
						onClick={() => d.setPreviewNotice(notice)}
					>
						<S.NoticeTitleText className="notice-title-text">
							{notice.title}
						</S.NoticeTitleText>
						{contentPreview && (
							<S.NoticeExcerpt>{contentPreview}</S.NoticeExcerpt>
						)}
					</S.NoticeTitleButton>
				</th>
				<td data-col="status">
					<S.StatusBadge $active={notice.active}>
						{notice.active ? (
							<FaCheckCircle aria-hidden="true" />
						) : (
							<FaEyeSlash aria-hidden="true" />
						)}
						{notice.active ? "노출 중" : "비활성"}
					</S.StatusBadge>
				</td>
				<td data-col="author">{notice.createdByName || "시스템 관리자"}</td>
				<td data-col="date">
					<S.DateBlock>
						<span>{formatDate(notice.createdAt)}</span>
						{notice.updatedAt && notice.updatedAt !== notice.createdAt && (
							<small>수정 {formatDate(notice.updatedAt)}</small>
						)}
					</S.DateBlock>
				</td>
				<td data-col="actions">
					<S.ActionGroup>
						<S.RowButton
							type="button"
							onClick={() => d.setPreviewNotice(notice)}
							aria-label={`"${notice.title}" 미리보기`}
						>
							<FaEye aria-hidden="true" />
							보기
						</S.RowButton>
						<S.RowButton
							type="button"
							$variant="primary"
							onClick={() => d.openEditModal(notice)}
							aria-label={`"${notice.title}" 수정`}
						>
							<FaEdit aria-hidden="true" />
							수정
						</S.RowButton>
						<S.RowButton
							type="button"
							$variant="toggle"
							disabled={isToggling}
							onClick={() => d.handleToggleActive(notice)}
							aria-label={`"${notice.title}" ${notice.active ? "비활성화" : "활성화"}`}
						>
							{isToggling
								? "변경 중..."
								: notice.active
									? "숨기기"
									: "노출하기"}
						</S.RowButton>
						<S.RowButton
							type="button"
							$variant="danger"
							onClick={() => d.setDeleteTarget(notice)}
							aria-label={`"${notice.title}" 삭제`}
						>
							<FaTrash aria-hidden="true" />
							삭제
						</S.RowButton>
					</S.ActionGroup>
				</td>
			</tr>
		);
	};

	const tableCaptionId = `${idPrefix}-table-caption`;
	const searchInputId = `${idPrefix}-search`;
	const formDialogTitleId = `${idPrefix}-form-title`;
	const titleFieldId = `${idPrefix}-notice-title`;
	const titleErrorId = `${idPrefix}-notice-title-error`;
	const contentFieldId = `${idPrefix}-notice-content`;
	const contentErrorId = `${idPrefix}-notice-content-error`;
	const activeFieldId = `${idPrefix}-notice-active`;
	const previewDialogTitleId = `${idPrefix}-preview-title`;
	const deleteDialogTitleId = `${idPrefix}-delete-title`;

	if (d.loading) {
		return (
			<>
				<Header onUserNameClick={() => {}} />
				<LoadingSpinner message="시스템 공지사항을 불러오는 중..." />
			</>
		);
	}

	const selectedPriorityValue =
		d.formData.priority >= 20 ? 20 : d.formData.priority >= 10 ? 10 : 0;

	return (
		<>
			<Header onUserNameClick={() => {}} />
			<S.PageWrapper>
				<S.Container>
					<S.BreadcrumbBar aria-label="관리자 경로">
						<S.BackLink
							type="button"
							onClick={() => navigate("/super-admin")}
						>
							<FaArrowLeft aria-hidden="true" />
							시스템 관리자 대시보드
						</S.BackLink>
					</S.BreadcrumbBar>

					<S.HeroHeader>
						<S.HeroText>
							<S.TitleRow>
								<FaBullhorn aria-hidden="true" size={24} />
								<S.HeroTitle>시스템 공지사항 관리</S.HeroTitle>
							</S.TitleRow>
							<S.HeroSubtitle>
								메인 페이지 공지사항 영역에 노출되는 전체 시스템 공지를 작성하고
								관리합니다.
							</S.HeroSubtitle>
						</S.HeroText>
						<S.CreateButton type="button" onClick={d.openCreateModal}>
							<FaPlus aria-hidden="true" />새 공지 작성
						</S.CreateButton>
					</S.HeroHeader>

					<S.StatsGrid aria-label="공지사항 요약 통계">
						<S.StatCard>
							<S.StatIconWrap $bg="#eef2ff" $color="#4f46e5">
								<FaBullhorn aria-hidden="true" />
							</S.StatIconWrap>
							<S.StatBody>
								<S.StatLabel>전체 공지</S.StatLabel>
								<S.StatValue>{d.stats.total.toLocaleString()}</S.StatValue>
							</S.StatBody>
						</S.StatCard>
						<S.StatCard>
							<S.StatIconWrap $bg="#dcfce7" $color="#15803d">
								<FaCheckCircle aria-hidden="true" />
							</S.StatIconWrap>
							<S.StatBody>
								<S.StatLabel>노출 중</S.StatLabel>
								<S.StatValue>
									{d.stats.activeCount.toLocaleString()}
								</S.StatValue>
							</S.StatBody>
						</S.StatCard>
						<S.StatCard>
							<S.StatIconWrap $bg="#f1f5f9" $color="#64748b">
								<FaEyeSlash aria-hidden="true" />
							</S.StatIconWrap>
							<S.StatBody>
								<S.StatLabel>비활성</S.StatLabel>
								<S.StatValue>
									{d.stats.inactiveCount.toLocaleString()}
								</S.StatValue>
							</S.StatBody>
						</S.StatCard>
						<S.StatCard>
							<S.StatIconWrap $bg="#fef3c7" $color="#b45309">
								<FaStar aria-hidden="true" />
							</S.StatIconWrap>
							<S.StatBody>
								<S.StatLabel>중요·긴급 공지</S.StatLabel>
								<S.StatValue>
									{d.stats.importantCount.toLocaleString()}
								</S.StatValue>
							</S.StatBody>
						</S.StatCard>
					</S.StatsGrid>

					{d.loadError && (
						<S.Banner $variant="error" role="alert">
							<S.BannerText>
								<FaExclamationCircle aria-hidden="true" />
								<span>{d.loadError}</span>
							</S.BannerText>
							<S.BannerAction type="button" onClick={d.fetchNotices}>
								다시 불러오기
							</S.BannerAction>
						</S.Banner>
					)}

					{d.feedback && (
						<S.Banner
							$variant={d.feedback.type}
							role={d.feedback.type === "error" ? "alert" : "status"}
							aria-live="polite"
						>
							<S.BannerText>
								{d.feedback.type === "success" ? (
									<FaCheckCircle aria-hidden="true" />
								) : (
									<FaExclamationCircle aria-hidden="true" />
								)}
								<span>{d.feedback.text}</span>
							</S.BannerText>
							<S.BannerAction
								type="button"
								onClick={d.clearFeedback}
								aria-label="알림 닫기"
							>
								닫기
							</S.BannerAction>
						</S.Banner>
					)}

					<S.ToolbarCard>
						<S.SearchLandmark aria-label="시스템 공지 검색 및 필터">
							<S.SearchInputGroup>
								<S.VisuallyHidden as="label" htmlFor={searchInputId}>
									공지사항 검색
								</S.VisuallyHidden>
								<S.SearchIcon aria-hidden="true">
									<FaSearch size={14} />
								</S.SearchIcon>
								<S.SearchInput
									id={searchInputId}
									name="q"
									type="search"
									value={d.searchQuery}
									onChange={(e) => d.setSearchQuery(e.target.value)}
									placeholder="제목, 내용, 작성자로 검색..."
									autoComplete="off"
									spellCheck={false}
								/>
								{d.searchQuery && (
									<S.ClearSearchButton
										type="button"
										onClick={() => d.setSearchQuery("")}
										aria-label="검색어 지우기"
									>
										<FaTimes size={12} aria-hidden="true" />
									</S.ClearSearchButton>
								)}
							</S.SearchInputGroup>

							<S.ToolbarRight>
								<S.FilterFieldset>
									<S.VisuallyHidden as="legend">
										노출 상태 필터
									</S.VisuallyHidden>
									{STATUS_FILTER_OPTIONS.map((option) => {
										const radioId = `${idPrefix}-filter-${option.value}`;
										return (
											<S.FilterOption key={option.value}>
												<input
													type="radio"
													id={radioId}
													name="statusFilter"
													value={option.value}
													checked={d.statusFilter === option.value}
													onChange={() => d.setStatusFilter(option.value)}
												/>
												<label htmlFor={radioId}>{option.label}</label>
											</S.FilterOption>
										);
									})}
								</S.FilterFieldset>
								<S.ResultCount>
									총 {d.filteredNotices.length.toLocaleString()}건
								</S.ResultCount>
							</S.ToolbarRight>
						</S.SearchLandmark>
					</S.ToolbarCard>

					<S.TableCard>
						{d.filteredNotices.length > 0 ? (
							<S.TableWrapper
								tabIndex={0}
								role="region"
								aria-labelledby={tableCaptionId}
							>
								<S.Table>
									<caption id={tableCaptionId}>시스템 공지사항 목록</caption>
									<thead>
										<tr>
											<th scope="col" style={{ width: "100px" }}>
												우선순위
											</th>
											<th scope="col">제목 및 내용</th>
											<th scope="col" style={{ width: "110px" }}>
												노출 상태
											</th>
											<th scope="col" style={{ width: "120px" }}>
												작성자
											</th>
											<th scope="col" style={{ width: "125px" }}>
												등록일
											</th>
											<th scope="col" style={{ width: "260px" }}>
												관리
											</th>
										</tr>
									</thead>
									<tbody>{d.filteredNotices.map(renderNoticeRow)}</tbody>
								</S.Table>
							</S.TableWrapper>
						) : (
							<S.EmptyState>
								<S.EmptyIcon aria-hidden="true">
									<FaBullhorn />
								</S.EmptyIcon>
								<S.EmptyTitle>
									{d.notices.length === 0
										? "등록된 시스템 공지사항이 없습니다"
										: "조건에 맞는 공지사항이 없습니다"}
								</S.EmptyTitle>
								<S.EmptyDescription>
									{d.notices.length === 0
										? "첫 시스템 공지사항을 작성하면 메인 페이지 공지 영역에 노출됩니다."
										: "검색어나 상태 필터를 변경해보세요."}
								</S.EmptyDescription>
								{d.notices.length === 0 ? (
									<S.EmptyActionButton
										type="button"
										onClick={d.openCreateModal}
									>
										<FaPlus aria-hidden="true" />첫 공지 작성하기
									</S.EmptyActionButton>
								) : (
									<S.SecondaryButton
										type="button"
										onClick={() => {
											d.setSearchQuery("");
											d.setStatusFilter("ALL");
										}}
									>
										필터 초기화
									</S.SecondaryButton>
								)}
							</S.EmptyState>
						)}
					</S.TableCard>
				</S.Container>
			</S.PageWrapper>

			{/* 작성 / 수정 모달 */}
			<S.NativeDialog
				ref={formDialogRef}
				aria-labelledby={formDialogTitleId}
				{...({ closedby: "any" } as Record<string, string>)}
			>
				<S.DialogHeader>
					<h1 id={formDialogTitleId}>
						{d.editingNotice ? "시스템 공지 수정" : "새 시스템 공지 작성"}
					</h1>
					<S.DialogCloseButton
						type="button"
						onClick={d.closeFormModal}
						aria-label="모달 닫기"
					>
						<FaTimes aria-hidden="true" />
					</S.DialogCloseButton>
				</S.DialogHeader>

				<form
					onSubmit={handleFormSubmit}
					noValidate
					aria-labelledby={formDialogTitleId}
				>
					<S.DialogBody>
						{d.modalError && (
							<S.Banner $variant="error" role="alert">
								<S.BannerText>
									<FaExclamationCircle aria-hidden="true" />
									<span>{d.modalError}</span>
								</S.BannerText>
							</S.Banner>
						)}

						<S.FormField>
							<S.FieldLabelRow>
								<S.FieldLabel htmlFor={titleFieldId}>
									제목
									<span className="required-mark" aria-hidden="true">
										*
									</span>
								</S.FieldLabel>
								<S.CharCounter>{d.formData.title.length} / 200</S.CharCounter>
							</S.FieldLabelRow>
							<S.TextInput
								ref={titleInputRef}
								id={titleFieldId}
								name="title"
								type="text"
								maxLength={200}
								required
								autoFocus
								value={d.formData.title}
								onChange={(e) => d.handleFieldChange("title", e.target.value)}
								onBlur={() => d.handleFieldBlur("title")}
								placeholder="예: [안내] 2026학년도 1학기 서버 정기 점검 안내"
								aria-invalid={Boolean(d.formErrors.title)}
								aria-describedby={d.formErrors.title ? titleErrorId : undefined}
								$invalid={Boolean(d.formErrors.title)}
							/>
							{d.formErrors.title && (
								<S.FieldError id={titleErrorId} role="alert">
									{d.formErrors.title}
								</S.FieldError>
							)}
						</S.FormField>

						<S.PriorityFieldset>
							<legend>우선순위 (높을수록 상단 노출)</legend>
							<S.PriorityRadioGrid>
								{PRIORITY_OPTIONS.map((opt) => {
									const isSelected = selectedPriorityValue === opt.value;
									return (
										<S.PriorityRadioCard
											key={opt.value}
											$selected={isSelected}
										>
											<input
												type="radio"
												name="priority"
												value={opt.value}
												checked={isSelected}
												onChange={() =>
													d.handleFieldChange("priority", opt.value)
												}
											/>
											<span>
												{opt.label}{" "}
												<small
													style={{ fontWeight: 400, color: "#64748b" }}
												>
													({opt.description})
												</small>
											</span>
										</S.PriorityRadioCard>
									);
								})}
							</S.PriorityRadioGrid>
						</S.PriorityFieldset>

						<S.FormField>
							<S.FieldLabelRow>
								<S.FieldLabel htmlFor={contentFieldId}>
									내용
									<span className="required-mark" aria-hidden="true">
										*
									</span>
								</S.FieldLabel>
								<S.CharCounter>
									{d.formData.content.length.toLocaleString()}자
								</S.CharCounter>
							</S.FieldLabelRow>
							<S.TextArea
								ref={contentTextareaRef}
								id={contentFieldId}
								name="content"
								required
								rows={8}
								value={d.formData.content}
								onChange={(e) => d.handleFieldChange("content", e.target.value)}
								onBlur={() => d.handleFieldBlur("content")}
								placeholder="사용자들에게 전달할 시스템 공지 내용을 입력하세요."
								aria-invalid={Boolean(d.formErrors.content)}
								aria-describedby={
									d.formErrors.content ? contentErrorId : undefined
								}
								$invalid={Boolean(d.formErrors.content)}
							/>
							{d.formErrors.content ? (
								<S.FieldError id={contentErrorId} role="alert">
									{d.formErrors.content}
								</S.FieldError>
							) : (
								<S.FieldHint>
									줄바꿈이 그대로 유지되어 사용자 화면에 표시됩니다.
								</S.FieldHint>
							)}
						</S.FormField>

						<S.CheckboxRow>
							<input
								id={activeFieldId}
								name="active"
								type="checkbox"
								checked={d.formData.active}
								onChange={(e) =>
									d.handleFieldChange("active", e.target.checked)
								}
							/>
							<label htmlFor={activeFieldId}>
								<span>즉시 활성화 (메인 페이지 노출)</span>
								<small>
									해제하면 비활성 상태로 저장되어 목록에서만 확인할 수 있습니다.
								</small>
							</label>
						</S.CheckboxRow>
					</S.DialogBody>

					<S.DialogFooter>
						<S.SecondaryButton
							type="button"
							onClick={d.closeFormModal}
							disabled={d.submitting}
						>
							취소
						</S.SecondaryButton>
						<S.PrimarySubmitButton type="submit" disabled={d.submitting}>
							{d.submitting
								? "저장 중..."
								: d.editingNotice
									? "변경사항 저장"
									: "공지 등록"}
						</S.PrimarySubmitButton>
					</S.DialogFooter>
				</form>
			</S.NativeDialog>

			{/* 상세 미리보기 모달 */}
			<S.NativeDialog
				ref={previewDialogRef}
				$maxWidth="680px"
				aria-labelledby={previewDialogTitleId}
				{...({ closedby: "any" } as Record<string, string>)}
			>
				{d.previewNotice && (
					<>
						<S.DialogHeader>
							<h1 id={previewDialogTitleId}>{d.previewNotice.title}</h1>
							<S.DialogCloseButton
								type="button"
								onClick={() => d.setPreviewNotice(null)}
								aria-label="미리보기 닫기"
							>
								<FaTimes aria-hidden="true" />
							</S.DialogCloseButton>
						</S.DialogHeader>

						<S.DialogBody>
							<S.PreviewMeta>
								<S.PriorityBadge
									$level={getPriorityInfo(d.previewNotice.priority).level}
								>
									{getPriorityInfo(d.previewNotice.priority).label}
								</S.PriorityBadge>
								<S.StatusBadge $active={d.previewNotice.active}>
									{d.previewNotice.active ? "노출 중" : "비활성"}
								</S.StatusBadge>
								<span>
									작성자: {d.previewNotice.createdByName || "시스템 관리자"}
								</span>
								<span>등록: {formatDateTime(d.previewNotice.createdAt)}</span>
								{d.previewNotice.updatedAt &&
									d.previewNotice.updatedAt !== d.previewNotice.createdAt && (
										<span>
											수정: {formatDateTime(d.previewNotice.updatedAt)}
										</span>
									)}
							</S.PreviewMeta>
							<S.PreviewContent>{d.previewNotice.content}</S.PreviewContent>
						</S.DialogBody>

						<S.DialogFooter>
							<S.SecondaryButton
								type="button"
								onClick={() => d.setPreviewNotice(null)}
							>
								닫기
							</S.SecondaryButton>
							<S.PrimarySubmitButton
								type="button"
								onClick={() =>
									d.previewNotice && d.openEditModal(d.previewNotice)
								}
							>
								수정하기
							</S.PrimarySubmitButton>
						</S.DialogFooter>
					</>
				)}
			</S.NativeDialog>

			{/* 삭제 확인 모달 */}
			<S.NativeDialog
				ref={deleteDialogRef}
				$maxWidth="440px"
				aria-labelledby={deleteDialogTitleId}
				{...({ closedby: "any" } as Record<string, string>)}
			>
				{d.deleteTarget && (
					<>
						<S.DialogHeader>
							<h1 id={deleteDialogTitleId}>시스템 공지 삭제</h1>
							<S.DialogCloseButton
								type="button"
								onClick={() => d.setDeleteTarget(null)}
								aria-label="삭제 확인 닫기"
							>
								<FaTimes aria-hidden="true" />
							</S.DialogCloseButton>
						</S.DialogHeader>

						<S.DialogBody>
							<S.DeleteWarningText>
								<strong>"{d.deleteTarget.title}"</strong> 공지사항을
								삭제하시겠습니까? 삭제된 공지는 복구할 수 없습니다.
							</S.DeleteWarningText>
						</S.DialogBody>

						<S.DialogFooter>
							<S.SecondaryButton
								type="button"
								autoFocus
								onClick={() => d.setDeleteTarget(null)}
								disabled={d.deleting}
							>
								취소
							</S.SecondaryButton>
							<S.DangerSubmitButton
								type="button"
								onClick={d.confirmDelete}
								disabled={d.deleting}
							>
								{d.deleting ? "삭제 중..." : "삭제"}
							</S.DangerSubmitButton>
						</S.DialogFooter>
					</>
				)}
			</S.NativeDialog>
		</>
	);
}
