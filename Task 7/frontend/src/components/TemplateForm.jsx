
import React, { useState, useEffect } from 'react';
import {
  Form,
  Input,
  Select,
  Button,
  Space,
  Switch,
  Card,
  Row,
  Col,
  message,
  Alert
} from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import api, { testConnection, testPost } from '../services/api';

const { Option } = Select;
const { TextArea } = Input;

const TemplateForm = ({ template, onSuccess, onCancel }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [cameraModels, setCameraModels] = useState([]);
  const [connectionStatus, setConnectionStatus] = useState('');

  useEffect(() => {
    fetchCameraModels();
    testBackendConnection();
    
    if (template) {
      form.setFieldsValue(template);
    }
  }, [template, form]);

  const testBackendConnection = async () => {
    try {
      const health = await testConnection();
      setConnectionStatus(`Connected to backend: ${health.message}`);
      console.log('Backend health:', health);
    } catch (error) {
      setConnectionStatus(`Backend connection error: ${error.message}`);
      console.error('Connection test failed:', error);
    }
  };

  const fetchCameraModels = async () => {
    try {
      // Mock camera models - in a real app, this would come from your API
      setCameraModels(['AXIS P1447', 'HIKVISION DS-2CD2343G0-I', 'DAHUA IPC-HFW1230S']);
    } catch (error) {
      message.error('Failed to fetch camera models');
    }
  };

  const onFinish = async (values) => {
    console.log('Form values:', values);
    setLoading(true);
    
    try {
      // First test the connection
      await testConnection();
      
      if (template) {
        const response = await api.put(`/templates/${template.id}`, values);
        console.log('Update response:', response);
      } else {
        const response = await api.post('/templates', values);
        console.log('Create response:', response);
      }
      
      message.success(template ? 'Template updated successfully' : 'Template created successfully');
      onSuccess();
    } catch (error) {
      console.error('API Error details:', error.response?.data || error.message);
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message;
      message.error(`Operation failed: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const testApiConnection = async () => {
    try {
      const testData = { test: 'connection', timestamp: new Date().toISOString() };
      const result = await testPost(testData);
      message.success(`API test successful: ${result.message}`);
    } catch (error) {
      message.error(`API test failed: ${error.message}`);
    }
  };

  const renderFieldForm = (field, index, { add, remove }) => (
    <Card 
      key={field.key} 
      title={`Field ${index + 1}`}
      extra={
        <Button
          type="text"
          danger
          icon={<DeleteOutlined />}
          onClick={() => remove(field.name)}
        />
      }
      style={{ marginBottom: 16 }}
    >
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            {...field}
            name={[field.name, 'name']}
            fieldKey={[field.fieldKey, 'name']}
            label="Field Name"
            rules={[{ required: true, message: 'Please enter field name' }]}
          >
            <Input placeholder="e.g., camera_id" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            {...field}
            name={[field.name, 'type']}
            fieldKey={[field.fieldKey, 'type']}
            label="Field Type"
            rules={[{ required: true, message: 'Please select field type' }]}
          >
            <Select placeholder="Select type">
              <Option value="string">String</Option>
              <Option value="number">Number</Option>
              <Option value="date">Date</Option>
              <Option value="boolean">Boolean</Option>
            </Select>
          </Form.Item>
        </Col>
      </Row>
      <Form.Item
        {...field}
        name={[field.name, 'required']}
        fieldKey={[field.fieldKey, 'required']}
        label="Required"
        valuePropName="checked"
      >
        <Switch />
      </Form.Item>
    </Card>
  );

  return (
    <div>
      {connectionStatus && (
        <Alert
          message={connectionStatus}
          type={connectionStatus.includes('error') ? 'error' : 'success'}
          style={{ marginBottom: 16 }}
          action={
            <Button size="small" onClick={testApiConnection}>
              Test API
            </Button>
          }
        />
      )}
      
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        initialValues={{
          is_active: true,
          camera_model: [],
          content: {
            fields: [{
              name: '',
              type: 'string',
              required: false
            }]
          }
        }}
      >
        {/* ... rest of the form code remains the same ... */}
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="name"
              label="Template Name"
              rules={[{ required: true, message: 'Please enter template name' }]}
            >
              <Input placeholder="e.g., Camera Maintenance Report" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="template_type"
              label="Template Type"
              rules={[{ required: true, message: 'Please select template type' }]}
            >
              <Select placeholder="Select type">
                <Option value="CSV">CSV</Option>
                <Option value="JSON">JSON</Option>
                <Option value="XML">XML</Option>
                <Option value="PDF">PDF</Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="description"
          label="Description"
        >
          <TextArea rows={3} placeholder="Template description..." />
        </Form.Item>

        <Form.Item
          name="camera_model"
          label="Applicable Camera Models"
        >
          <Select
            mode="multiple"
            placeholder="Select camera models"
            allowClear
          >
            {cameraModels.map(model => (
              <Option key={model} value={model}>
                {model}
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item
          name="is_active"
          label="Active"
          valuePropName="checked"
        >
          <Switch />
        </Form.Item>

        <Form.List name={['content', 'fields']}>
          {(fields, { add, remove }) => (
            <div>
              {fields.map(renderFieldForm)}
              <Button
                type="dashed"
                onClick={() => add()}
                icon={<PlusOutlined />}
                style={{ width: '100%', marginBottom: 16 }}
              >
                Add Field
              </Button>
            </div>
          )}
        </Form.List>

        <Form.Item>
          <Space>
            <Button type="primary" htmlType="submit" loading={loading}>
              {template ? 'Update Template' : 'Create Template'}
            </Button>
            <Button onClick={onCancel}>
              Cancel
            </Button>
            <Button onClick={testApiConnection}>
              Test Connection
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </div>
  );
};

export default TemplateForm;