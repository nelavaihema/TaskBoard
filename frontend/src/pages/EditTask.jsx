import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';
import TaskForm from '../components/TaskForm';
import Loader from '../components/Loader';
export default function EditTask() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  useEffect(() => {
    api
      .get(`/tasks/${id}`)
      .then(({ data }) => setTask(data.task))
      .catch((e) => {
        toast.error(e.response?.data?.message || 'Task not found');
        navigate('/tasks');
      });
  }, [id, navigate]);
  const submit = async (values) => {
    setSubmitting(true);
    try {
      await api.put(`/tasks/${id}`, values);
      toast.success('Task updated');
      navigate('/tasks');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Could not update task');
    } finally {
      setSubmitting(false);
    }
  };
  if (!task) return <Loader label="Loading task" />;
  return (
    <section className="form-page">
      <p className="eyebrow">Refine the plan</p>
      <h2>Edit task</h2>
      <p className="muted">
        Keep the details aligned with where the work is now.
      </p>
      <TaskForm
        initialValues={task}
        onSubmit={submit}
        submitting={submitting}
        edit
      />
    </section>
  );
}
