import { useState } from 'react';
import { App, Button, Collapse, Form, Input, InputNumber, Modal, Skeleton } from 'antd';
import { DeleteOutlined, EditOutlined, ExportOutlined, PlusOutlined } from '@ant-design/icons';
import { useCreateFaqMutation, useDeleteFaqMutation, useGetFaqsQuery, useUpdateFaqMutation } from '@/api/faqApi';
import type { Faq, FaqInput } from '@/api/types';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { PageHeader } from '@/components/PageHeader';
import { applyFormErrors, getErrorMessage } from '@/utils/errors';

function FaqFormModal({ faq, open, onClose }: { faq: Faq | null; open: boolean; onClose: () => void }) {
  const { message } = App.useApp();
  const [form] = Form.useForm<FaqInput>();
  const [createFaq, { isLoading: creating }] = useCreateFaqMutation();
  const [updateFaq, { isLoading: updating }] = useUpdateFaqMutation();

  const onFinish = async (values: FaqInput) => {
    const body = { ...values, category: values.category?.trim() || undefined };
    try {
      if (faq) await updateFaq({ id: faq._id, ...body }).unwrap();
      else await createFaq(body).unwrap();
      message.success(faq ? 'FAQ updated' : 'FAQ added');
      onClose();
    } catch (err) {
      applyFormErrors(form, err);
      message.error(getErrorMessage(err));
    }
  };

  return (
    <Modal
      open={open}
      title={faq ? 'Edit FAQ' : 'Add FAQ'}
      onCancel={onClose}
      onOk={() => form.submit()}
      okText={faq ? 'Save' : 'Add'}
      confirmLoading={creating || updating}
      destroyOnClose
      afterOpenChange={(visible) => {
        if (visible) form.setFieldsValue(faq ?? { question: '', answer: '', category: '', order: undefined });
      }}
    >
      <Form form={form} layout="vertical" onFinish={onFinish} requiredMark={false} preserve={false}>
        <Form.Item name="question" label="Question" rules={[{ required: true, whitespace: true, message: 'Enter the question' }]}>
          <Input maxLength={200} placeholder="How does Seluna verify members?" />
        </Form.Item>
        <Form.Item name="answer" label="Answer" rules={[{ required: true, whitespace: true, message: 'Enter the answer' }]}>
          <Input.TextArea rows={5} maxLength={2000} showCount placeholder="Write a short, friendly answer." />
        </Form.Item>
        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
          <Form.Item name="category" label="Category (optional)">
            <Input placeholder="Account, Safety, Payments…" maxLength={40} />
          </Form.Item>
          <Form.Item name="order" label="Order (optional)" tooltip="Lower numbers show first">
            <InputNumber className="!w-full" min={0} max={999} />
          </Form.Item>
        </div>
      </Form>
    </Modal>
  );
}

export default function FaqPage() {
  const { modal, message } = App.useApp();
  const { data, isLoading, isError, error, refetch } = useGetFaqsQuery();
  const [deleteFaq] = useDeleteFaqMutation();
  const [editing, setEditing] = useState<Faq | null>(null);
  const [open, setOpen] = useState(false);

  const openForm = (faq: Faq | null) => {
    setEditing(faq);
    setOpen(true);
  };

  const confirmDelete = (faq: Faq) =>
    modal.confirm({
      title: 'Delete this FAQ?',
      content: faq.question,
      okText: 'Delete',
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await deleteFaq(faq._id).unwrap();
          message.success('FAQ deleted');
        } catch (err) {
          message.error(getErrorMessage(err));
          throw err;
        }
      },
    });

  return (
    <div className="space-y-4">
      <PageHeader
        title="FAQs"
        subtitle="Shown in the app's Help & Support screen and on the public support page."
        actions={
          <>
            <Button icon={<ExportOutlined />} href="/support" target="_blank">
              View support page
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => openForm(null)}>
              Add FAQ
            </Button>
          </>
        }
      />

      <section className="seluna-card">
        {isLoading ? (
          <Skeleton active paragraph={{ rows: 6 }} />
        ) : isError ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : !data?.data.length ? (
          <EmptyState
            title="No FAQs yet"
            description="Add the questions members ask most often."
            action={
              <Button type="primary" icon={<PlusOutlined />} onClick={() => openForm(null)}>
                Add FAQ
              </Button>
            }
          />
        ) : (
          <Collapse
            accordion
            bordered={false}
            className="!bg-transparent"
            items={data.data.map((f) => ({
              key: f._id,
              label: (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{f.question}</span>
                  {f.category && <span className="chip">{f.category}</span>}
                </div>
              ),
              extra: (
                <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                  <Button type="text" size="small" icon={<EditOutlined />} aria-label="Edit FAQ" onClick={() => openForm(f)} />
                  <Button
                    type="text"
                    size="small"
                    danger
                    icon={<DeleteOutlined />}
                    aria-label="Delete FAQ"
                    onClick={() => confirmDelete(f)}
                  />
                </div>
              ),
              children: <p className="m-0 whitespace-pre-line text-muted">{f.answer}</p>,
            }))}
          />
        )}
      </section>

      <FaqFormModal faq={editing} open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
