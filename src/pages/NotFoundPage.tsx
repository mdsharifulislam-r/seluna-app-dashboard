import { Button } from 'antd';
import { useNavigate } from 'react-router-dom';
import { EmptyState } from '@/components/EmptyState';

export default function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <div className="seluna-card">
      <EmptyState
        title="This page drifted off"
        description="The page you're looking for doesn't exist or has moved."
        action={
          <Button type="primary" onClick={() => navigate('/')}>
            Back to dashboard
          </Button>
        }
      />
    </div>
  );
}
