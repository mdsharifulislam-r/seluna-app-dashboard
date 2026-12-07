import { useEffect, useMemo, useState } from 'react';
import { App, Button, Form, Input, InputNumber, Modal, Upload } from 'antd';
import { DeleteOutlined, InboxOutlined, LinkOutlined, EnvironmentOutlined, TagOutlined } from '@ant-design/icons';
import { useCreateDealMutation, useUpdateDealMutation } from '@/api/dealsApi';
import type { Deal } from '@/api/types';
import { applyFormErrors, getErrorMessage } from '@/utils/errors';
import { fileUrl } from '@/utils/format';

interface Values {
  title: string;
  description: string;
  ref_url: string;
  address: string;
  discount_percent?: number | null;
  coupon_code?: string;
}

interface Props {
  open: boolean;
  deal?: Deal | null;
  onClose: () => void;
}

const MAX_MB = 5;

export function DealFormModal({ open, deal, onClose }: Props) {
  const [form] = Form.useForm<Values>();
  const { message } = App.useApp();
  const [file, setFile] = useState<File | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [create, { isLoading: creating }] = useCreateDealMutation();
  const [update, { isLoading: updating }] = useUpdateDealMutation();
  const isEdit = Boolean(deal);

  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : fileUrl(deal?.image)), [file, deal]);
  useEffect(
    () => () => {
      if (file && previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [file, previewUrl],
  );

  useEffect(() => {
    if (!open) return;
    setFile(null);
    setImageError(null);
    form.resetFields();
    if (deal) {
      form.setFieldsValue({
        title: deal.title,
        description: deal.description ?? '',
        ref_url: deal.ref_url ?? '',
        address: deal.address ?? '',
        discount_percent: deal.discount_percent ?? null,
        coupon_code: deal.coupon_code ?? '',
      });
    }
  }, [open, deal, form]);

  const onFinish = async (values: Values) => {
    if (!isEdit && !file) {
      setImageError('Please add a cover image');
      return;
    }
    const fd = new FormData();
    if (file) fd.append('image', file);
    fd.append('title', values.title.trim());
    fd.append('description', values.description.trim());
    fd.append('ref_url', values.ref_url.trim());
    fd.append('address', values.address.trim());
    if (values.discount_percent !== null && values.discount_percent !== undefined) {
      fd.append('discount_percent', String(values.discount_percent));
    }
    const coupon = values.coupon_code?.trim() ?? '';
    if (coupon || isEdit) fd.append('coupon_code', coupon);

    try {
      if (isEdit && deal) {
        await update({ id: deal._id, body: fd }).unwrap();
        message.success('Deal updated');
      } else {
        await create(fd).unwrap();
        message.success('Deal created');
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
      title={isEdit ? 'Edit deal' : 'New deal'}
      width={640}
      destroyOnClose
      footer={[
        <Button key="cancel" onClick={onClose}>
          Cancel
        </Button>,
        <Button key="save" type="primary" loading={creating || updating} onClick={() => form.submit()}>
          {isEdit ? 'Save changes' : 'Create deal'}
        </Button>,
      ]}
    >
      <Form form={form} layout="vertical" requiredMark="optional" onFinish={onFinish} className="pt-2">
        <Form.Item label="Image" required={!isEdit} validateStatus={imageError ? 'error' : undefined} help={imageError}>
          {previewUrl ? (
            <div className="relative overflow-hidden rounded-[14px] border border-border">
              <img src={previewUrl} alt="Deal preview" className="block h-48 w-full object-cover" />
              <div className="absolute right-2 top-2 flex gap-2">
                <Upload
                  accept="image/*"
                  showUploadList={false}
                  beforeUpload={(f) => {
                    if (f.size > MAX_MB * 1024 * 1024) {
                      message.error(`Image must be under ${MAX_MB}MB`);
                      return Upload.LIST_IGNORE;
                    }
                    setFile(f);
                    setImageError(null);
                    return false;
                  }}
                >
                  <Button size="small">Replace</Button>
                </Upload>
                {file && (
                  <Button
                    size="small"
                    danger
                    icon={<DeleteOutlined />}
                    aria-label="Remove new image"
                    onClick={() => setFile(null)}
                  />
                )}
              </div>
            </div>
          ) : (
            <Upload.Dragger
              accept="image/*"
              multiple={false}
              showUploadList={false}
              beforeUpload={(f) => {
                if (!f.type.startsWith('image/')) {
                  message.error('Please choose an image file');
                  return Upload.LIST_IGNORE;
                }
                if (f.size > MAX_MB * 1024 * 1024) {
                  message.error(`Image must be under ${MAX_MB}MB`);
                  return Upload.LIST_IGNORE;
                }
                setFile(f);
                setImageError(null);
                return false;
              }}
              style={{ background: 'var(--surface-2)' }}
            >
              <p className="ant-upload-drag-icon">
                <InboxOutlined style={{ color: 'var(--primary)' }} />
              </p>
              <p className="ant-upload-text">Click or drag an image here</p>
              <p className="ant-upload-hint">JPG, PNG or WebP up to {MAX_MB}MB</p>
            </Upload.Dragger>
          )}
        </Form.Item>

        <Form.Item
          name="title"
          label="Title"
          rules={[{ required: true, whitespace: true, message: 'Title is required' }, { max: 120 }]}
        >
          <Input placeholder="e.g. 20% off boutique stays in Lisbon" />
        </Form.Item>
        <Form.Item
          name="description"
          label="Description"
          rules={[{ required: true, whitespace: true, message: 'Description is required' }, { max: 2000 }]}
        >
          <Input.TextArea
            autoSize={{ minRows: 3, maxRows: 8 }}
            showCount
            maxLength={2000}
            placeholder="What do members get?"
          />
        </Form.Item>
        <Form.Item
          name="ref_url"
          label="Reference link"
          rules={[
            { required: true, message: 'Reference link is required' },
            { type: 'url', message: 'Enter a valid URL (https://…)' },
          ]}
        >
          <Input prefix={<LinkOutlined />} placeholder="https://partner.com/offer" />
        </Form.Item>
        <Form.Item
          name="address"
          label="Address"
          rules={[{ required: true, whitespace: true, message: 'Address is required' }]}
        >
          <Input prefix={<EnvironmentOutlined />} placeholder="Street, city, country" />
        </Form.Item>
        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
          <Form.Item
            name="discount_percent"
            label="Discount %"
            rules={[{ type: 'number', min: 0, max: 100, message: 'Between 0 and 100' }]}
          >
            <InputNumber min={0} max={100} precision={0} addonAfter="%" style={{ width: '100%' }} placeholder="20" />
          </Form.Item>
          <Form.Item name="coupon_code" label="Coupon code" rules={[{ max: 40 }]}>
            <Input prefix={<TagOutlined />} placeholder="SELUNA20" style={{ textTransform: 'uppercase' }} />
          </Form.Item>
        </div>
      </Form>
    </Modal>
  );
}
