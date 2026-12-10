import { useParams } from 'react-router-dom';
import { ClientProfileCorePage } from '@/pages/ClientCorePages';

export function ClientProfileRoute() {
  const { handle = '' } = useParams();
  return <ClientProfileCorePage handle={handle} />;
}

export function ClientSubscribeRoute() {
  const { handle = '' } = useParams();
  return <ClientProfileCorePage handle={handle} forceSubscribe />;
}
