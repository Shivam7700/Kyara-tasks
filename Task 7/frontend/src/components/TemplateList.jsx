
import React, { useState, useEffect } from 'react';
import { 
  Table, 
  Button, 
  Space, 
  Tag, 
  message, 
  Modal, 
  Select,
  Switch 
} from 'antd';
import { 
  EditOutlined, 
  DeleteOutlined, 
  PlusOutlined,
  EyeOutlined 
} from '@ant-design/icons';
import TemplateForm from './TemplateForm';
import api from '../services/api';

const { Option } = Select;

const TemplateList = () => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [filters, setFilters] = useState({
    type: '',
    active: undefined,
    camera_model: ''
  });

  useEffect(() => {
    fetchTemplates();
  }, [filters]);

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.type) params.append('type', filters.type);
      if (filters.active !== undefined) params.append('active', filters.active);
      if (filters.camera_model) params.append('camera_model', filters.camera_model);

      const response = await api.get(`/templates?${params}`);
      setTemplates(response.data.data);
    } catch (error) {
      message.error('Failed to fetch templates');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    Modal.confirm({
      title: 'Are you sure you want to delete this template?',
      content: 'This action cannot be undone.',
      onOk: async () => {
        try {
          await api.delete(`/templates/${id}`);
          message.success('Template deleted successfully');
          fetchTemplates();
        } catch (error) {
          message.error('Failed to delete template');
        }
      }
    });
  };

  const handleEdit = (template) => {
    setEditingTemplate(template);
    setModalVisible(true);
  };

  const handleModalClose = () => {
    setModalVisible(false);
    setEditingTemplate(null);
  };

  const handleSuccess = () => {
    message.success(editingTemplate ? 'Template updated successfully' : 'Template created successfully');
    setModalVisible(false);
    setEditingTemplate(null);
    fetchTemplates();
  };

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Type',
      dataIndex: 'template_type',
      key: 'type',
      render: (type) => <Tag color={getTypeColor(type)}>{type}</Tag>
    },
    {
      title: 'Camera Models',
      dataIndex: 'camera_model',
      key: 'camera_model',
      render: (models) => models.map(model => (
        <Tag key={model} color="blue">{model}</Tag>
      ))
    },
    {
      title: 'Status',
      dataIndex: 'is_active',
      key: 'status',
      render: (active) => (
        <Tag color={active ? 'green' : 'red'}>
          {active ? 'Active' : 'Inactive'}
        </Tag>
      )
    },
    {
      title: 'Created',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date) => new Date(date).toLocaleDateString()
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size="middle">
          <Button 
            icon={<EyeOutlined />} 
            size="small"
            onClick={() => handleEdit(record)}
          >
            View
          </Button>
          <Button 
            icon={<EditOutlined />} 
            size="small"
            onClick={() => handleEdit(record)}
          >
            Edit
          </Button>
          <Button 
            icon={<DeleteOutlined />} 
            size="small"
            danger
            onClick={() => handleDelete(record.id)}
          >
            Delete
          </Button>
        </Space>
      )
    }
  ];

  const getTypeColor = (type) => {
    const colors = {
      CSV: 'green',
      JSON: 'blue',
      XML: 'orange',
      PDF: 'red'
    };
    return colors[type] || 'default';
  };

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Space>
          <Select
            placeholder="Filter by type"
            value={filters.type}
            onChange={(value) => setFilters(prev => ({ ...prev, type: value }))}
            style={{ width: 120 }}
            allowClear
          >
            <Option value="CSV">CSV</Option>
            <Option value="JSON">JSON</Option>
            <Option value="XML">XML</Option>
            <Option value="PDF">PDF</Option>
          </Select>
          
          <Select
            placeholder="Filter by status"
            value={filters.active}
            onChange={(value) => setFilters(prev => ({ ...prev, active: value }))}
            style={{ width: 120 }}
            allowClear
          >
            <Option value={true}>Active</Option>
            <Option value={false}>Inactive</Option>
          </Select>

          <Button 
            type="primary" 
            icon={<PlusOutlined />}
            onClick={() => setModalVisible(true)}
          >
            New Template
          </Button>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={templates}
        loading={loading}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />

      <Modal
        title={editingTemplate ? 'Edit Template' : 'Create Template'}
        open={modalVisible}
        onCancel={handleModalClose}
        footer={null}
        width={800}
      >
        <TemplateForm
          template={editingTemplate}
          onSuccess={handleSuccess}
          onCancel={handleModalClose}
        />
      </Modal>
    </div>
  );
};

export default TemplateList;