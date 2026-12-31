"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Field } from "@/components/ui/field";
import { inputClass } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { Table, TBody, Td, Th, THead, TableMessage, Tr } from "@/components/ui/table";
import { MEMBER_STATUS, GENDER_OPTIONS, statusMeta } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import { getErrorMessage } from "@/lib/http";
import { memberService } from "@/services/member-service";
import type { PageResult } from "@/types/api";
import type { Member, MemberStatus } from "@/types/domain";

interface MemberForm {
  name: string;
  phone: string;
  gender: string;
  status: MemberStatus;
}

const EMPTY_FORM: MemberForm = { name: "", phone: "", gender: "男", status: "ACTIVE" };
const PAGE_SIZE = 10;

export function MembersView() {
  const [page, setPage] = useState(1);
  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [applied, setApplied] = useState({ name: "", status: "" });

  const [data, setData] = useState<PageResult<Member>>({ list: [], total: 0, page: 1, size: PAGE_SIZE });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    // 延后到微任务再更新 loading，避免在 effect 同步阶段直接触发状态更新
    await Promise.resolve();
    setLoading(true);
    setError(null);
    try {
      const result = await memberService.page({
        name: applied.name || undefined,
        status: applied.status || undefined,
        page,
        size: PAGE_SIZE,
      });
      setData(result);
    } catch (err) {
      setError(getErrorMessage(err, "加载会员列表失败"));
    } finally {
      setLoading(false);
    }
  }, [applied, page]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    setPage(1);
    setApplied({ name: keyword.trim(), status: statusFilter });
  };

  const resetSearch = () => {
    setKeyword("");
    setStatusFilter("");
    setPage(1);
    setApplied({ name: "", status: "" });
  };

  // 新增 / 编辑弹窗
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Member | null>(null);
  const [form, setForm] = useState<MemberForm>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (member: Member) => {
    setEditing(member);
    setForm({
      name: member.name,
      phone: member.phone,
      gender: member.gender ?? "男",
      status: member.status,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    if (!saving) setModalOpen(false);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) {
      setFormError("请填写姓名和手机号");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        gender: form.gender,
        status: form.status,
      };
      if (editing) {
        await memberService.update(editing.id, payload);
      } else {
        await memberService.create(payload);
      }
      setModalOpen(false);
      setPage(1);
      await load();
    } catch (err) {
      setFormError(getErrorMessage(err, "保存失败"));
    } finally {
      setSaving(false);
    }
  };

  // 删除确认
  const [deleting, setDeleting] = useState<Member | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      await memberService.remove(deleting.id);
      setDeleting(null);
      await load();
    } catch (err) {
      setDeleteError(getErrorMessage(err, "删除失败"));
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="会员管理"
        description="维护会员档案、联系方式与会员状态；存在会员卡、预约、支付或签到记录的会员不可删除。"
        actions={
          <Button onClick={openCreate}>
            <Plus className="size-4" aria-hidden="true" />
            新增会员
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <form onSubmit={handleSearch} className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-5 py-4">
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="按姓名搜索"
            aria-label="按姓名搜索"
            className={`${inputClass} w-52`}
          />
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="按状态筛选"
            className={`${inputClass} w-36`}
          >
            <option value="">全部状态</option>
            {Object.entries(MEMBER_STATUS).map(([value, meta]) => (
              <option key={value} value={value}>
                {meta.label}
              </option>
            ))}
          </select>
          <Button type="submit" size="md">
            <Search className="size-4" aria-hidden="true" />
            查询
          </Button>
          <Button type="button" variant="ghost" onClick={resetSearch}>
            重置
          </Button>
        </form>

        <Table>
          <THead>
            <Tr>
              <Th>会员编号</Th>
              <Th>姓名</Th>
              <Th>手机号</Th>
              <Th>性别</Th>
              <Th>状态</Th>
              <Th>入会时间</Th>
              <Th className="text-right">操作</Th>
            </Tr>
          </THead>
          <TBody>
            <TableMessage
              colSpan={7}
              loading={loading}
              error={error}
              empty={data.list.length === 0}
              emptyText="暂无会员数据"
            />
            {!loading &&
              !error &&
              data.list.map((member) => {
                const meta = statusMeta(MEMBER_STATUS, member.status);
                return (
                  <Tr key={member.id}>
                    <Td className="font-mono text-xs text-slate-500">M{String(member.id).padStart(4, "0")}</Td>
                    <Td className="font-medium text-slate-900">{member.name}</Td>
                    <Td>{member.phone}</Td>
                    <Td>{member.gender ?? "—"}</Td>
                    <Td>
                      <Badge tone={meta.tone} dot>
                        {meta.label}
                      </Badge>
                    </Td>
                    <Td className="text-slate-500">{formatDateTime(member.createdAt)}</Td>
                    <Td className="text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(member)}>
                          <Pencil className="size-3.5" aria-hidden="true" />
                          编辑
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                          onClick={() => {
                            setDeleteError(null);
                            setDeleting(member);
                          }}
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                          删除
                        </Button>
                      </div>
                    </Td>
                  </Tr>
                );
              })}
          </TBody>
        </Table>
        <Pagination page={page} size={PAGE_SIZE} total={data.total} onChange={setPage} />
      </Card>

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editing ? "编辑会员" : "新增会员"}
        description={editing ? "修改会员基础信息与状态。" : "登记新会员，会员编号由系统自动生成。"}
        footer={
          <>
            <Button variant="outline" onClick={closeModal} disabled={saving}>
              取消
            </Button>
            <Button type="submit" form="member-form" loading={saving}>
              {editing ? "保存修改" : "确认新增"}
            </Button>
          </>
        }
      >
        <form id="member-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
          {formError && <Alert>{formError}</Alert>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="姓名" htmlFor="member-name" required>
              <input
                id="member-name"
                className={inputClass}
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="请输入会员姓名"
              />
            </Field>
            <Field label="手机号" htmlFor="member-phone" required>
              <input
                id="member-phone"
                className={inputClass}
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
                placeholder="6-20 位数字"
              />
            </Field>
            <Field label="性别" htmlFor="member-gender">
              <select
                id="member-gender"
                className={inputClass}
                value={form.gender}
                onChange={(event) => setForm({ ...form, gender: event.target.value })}
              >
                {GENDER_OPTIONS.map((gender) => (
                  <option key={gender} value={gender}>
                    {gender}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="会员状态" htmlFor="member-status">
              <select
                id="member-status"
                className={inputClass}
                value={form.status}
                onChange={(event) => setForm({ ...form, status: event.target.value as MemberStatus })}
              >
                {Object.entries(MEMBER_STATUS).map(([value, meta]) => (
                  <option key={value} value={value}>
                    {meta.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        title="删除会员"
        description={
          deleting
            ? `确认删除会员「${deleting.name}」（${deleting.phone}）吗？若该会员存在会员卡、预约、支付或签到记录，系统将拒绝删除。`
            : ""
        }
        loading={deleteBusy}
        error={deleteError}
        onConfirm={() => void handleDelete()}
        onClose={() => {
          if (!deleteBusy) setDeleting(null);
        }}
      />
    </div>
  );
}
