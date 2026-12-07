import { useEffect } from 'react';
import { Alert, App, Button, Form, Input, InputNumber, Modal, Select } from 'antd';
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { useCreatePlanMutation, useUpdatePlanMutation } from '@/api/plansApi';
import type { Plan, PlanCategory, PlanInput } from '@/api/types';
import { applyFormErrors, getErrorMessage } from '@/utils/errors';

interface Props {
  open: boolean;
  plan?: Plan | null;
  onClose: () => void;
}

export function PlanFormModal({ open, plan, onClose }: Props) {
  const [form] = Form.useForm<PlanInput>();
  const { message } = App.useApp();
  const [create, { isLoading: creating }] = useCreatePlanMutation();
  const [update, { isLoading: updating }] = useUpdatePlanMutation();
  const isEdit = Boolean(plan);
  const price = Form.useWatch('price', form);
  const priceChanged = isEdit && plan && typeof price === 'number' && price !== plan.price;

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    form.setFieldsValue(
      plan
        ? {
            name: plan.name,
            subtitle: plan.subtitle ?? '',
            price: plan.price,
            features: plan.features?.length ? plan.features : [''],
            category: plan.category,
            duration: plan.duration,
          }
        : { features: [''], category: 'month' as PlanCategory, duration: 1 },
    );
  }, [open, plan, form]);

  const onFinish = async (v: PlanInput) => {
    const body: PlanInput = {
      name: v.name.trim(),
      subtitle: (v.subtitle ?? '').trim(),
      price: Number(v.price),
      features: (v.features ?? []).map((f) => f.trim()).filter(Boolean),
      category: v.category,
      duration: Number(v.duration),
    };
    try {
      if (isEdit && plan) {
        await update({ id: plan._id, ...body }).unwrap();
        message.success('Plan updated');
      } else {
        await create(body).unwrap();
        message.success('Plan created');
      }
      onClose();
    } catch (err) {
      applyFormErrors(form, err);
      message.error(getErrorMessage(err));
    }
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      title={isEdit ? 'Edit plan' : 'New plan'}
      width={600}
      destroyOnClose
      footer={[
        <Button key="cancel" onClick={onClose}>
          Cancel
        </Button>,
        <Button key="save" type="primary" loading={creating || updating} onClick={() => form.submit()}>
          {isEdit ? 'Save changes' : 'Create plan'}
        </Button>,
      ]}
    >
      <Form form={form} layout="vertical" requiredMark="optional" onFinish={onFinish} className="pt-2">
        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
          <Form.Item
            name="name"
            label="Name"
            rules={[{ required: true, whitespace: true, message: 'Name is required' }, { max: 60 }]}
          >
            <Input placeholder="Premium" />
          </Form.Item>
          <Form.Item
            name="subtitle"
            label="Subtitle"
            rules={[{ required: true, whitespace: true, message: 'Subtitle is required' }, { max: 120 }]}
          >
            <Input placeholder="Everything you need to travel together" />
          </Form.Item>
        </div>
        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-3">
          <Form.Item
            name="price"
            label="Price (USD)"
            rules={[
              { required: true, message: 'Price is required' },
              { type: 'number', min: 0.5, message: 'At least $0.50' },
            ]}
          >
            <InputNumber prefix="$" min={0} step={0.5} precision={2} style={{ width: '100%' }} placeholder="9.99" />
          </Form.Item>
          <Form.Item
            name="duration"
            label="Duration"
            rules={[
              { required: true, message: 'Required' },
              { type: 'number', min: 1, message: 'At least 1' },
            ]}
          >
            <InputNumber min={1} precision={0} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="category" label="Billing period" rules={[{ required: true, message: 'Required' }]}>
            <Select
              options={[
                { value: 'week', label: 'Week' },
                { value: 'month', label: 'Month' },
                { value: 'year', label: 'Year' },
              ]}
            />
          </Form.Item>
        </div>

        {(priceChanged || !isEdit) && (
          <Alert
            className="mb-4"
            type="info"
            showIcon
            message="Changing the price creates a new Stripe price. Existing subscribers keep their current price."
          />
        )}

        <Form.List
          name="features"
          rules={[
            {
              validator: async (_, features?: string[]) => {
                if (!features?.some((f) => f?.trim())) throw new Error('Add at least one feature');
              },
            },
          ]}
        >
          {(fields, { add, remove }, { errors }) => (
            <div>
              <p className="m-0 mb-2 text-[14px]">Features</p>
              <div className="space-y-2">
                {fields.map((field, idx) => (
                  <div key={field.key} className="flex items-start gap-2">
                    <Form.Item
                      {...field}
                      className="!mb-0 flex-1"
                      rules={[{ max: 120, message: 'Keep it under 120 characters' }]}
                    >
                      <Input placeholder={`Feature ${idx + 1}`} aria-label={`Feature ${idx + 1}`} />
                    </Form.Item>
                    <Button
                      type="text"
                      danger
                      icon={<DeleteOutlined />}
                      aria-label={`Remove feature ${idx + 1}`}
                      disabled={fields.length === 1}
                      onClick={() => remove(field.name)}
                    />
                  </div>
                ))}
              </div>
              <Button type="dashed" block icon={<PlusOutlined />} className="mt-3" onClick={() => add('')}>
                Add feature
              </Button>
              <Form.ErrorList errors={errors} />
            </div>
          )}
        </Form.List>
      </Form>
    </Modal>
  );
}
