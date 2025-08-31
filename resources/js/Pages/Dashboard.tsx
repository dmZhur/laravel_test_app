// import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
// import { Head } from '@inertiajs/react';

// export default function Dashboard() {
//     return (
//         <AuthenticatedLayout
//             header={
//                 <h2 className="text-xl font-semibold leading-tight text-gray-800">
//                     Dashboard
//                 </h2>
//             }
//         >
//             <Head title="Dashboard" />

//             <div className="py-12">
//                 <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
//                     <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
//                         <div className="p-6 text-gray-900">
//                             You're logged in!
//                         </div>
//                     </div>
//                 </div>
//             </div>
//         </AuthenticatedLayout>
//     );
// }


import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { useState } from 'react';

export default function Dashboard({ tasks = [] }) {
  const { data, setData, post, processing, reset, errors } = useForm({ title: '' });
  const [submitting, setSubmitting] = useState(false);

  const addTask = (e: any) => {
    e.preventDefault();
    setSubmitting(true);
    post(route('tasks.store'), {
      onSuccess: () => { reset('title'); setSubmitting(false); },
      onError: () => setSubmitting(false),
    });
  };

  const markDone = (id: any) => {
    router.patch(route('tasks.complete', id));
  };

  const removeTask = (id: any) => {
    router.delete(route('tasks.destroy', id));
  };

  return (
    <AuthenticatedLayout
      header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Dashboard</h2>}
    >
      <Head title="Dashboard" />

      <div className="py-12">
        <div className="mx-auto max-w-3xl sm:px-6 lg:px-8">
          <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
            <div className="p-6 text-gray-900 space-y-6">
              <form onSubmit={addTask} className="flex gap-2">
                <input
                  type="text"
                  className="flex-1 rounded border px-3 py-2"
                  placeholder="New task title…"
                  value={data.title}
                  onChange={(e) => setData('title', e.target.value)}
                />
                <button
                  type="submit"
                  disabled={processing || submitting || !data.title.trim()}
                  className="rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50"
                >
                  Add task
                </button>
              </form>
              {errors.title && <p className="text-sm text-red-600">{errors.title}</p>}

              <ul className="divide-y">
                {tasks.map((t: any) => (
                  <li key={t.id} className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-2">
                      {t.completed ? (
                        <span className="text-gray-500 line-through">{t.title}</span>
                      ) : (
                        <span>{t.title}</span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      {!t.completed && (
                        <button
                          onClick={() => markDone(t.id)}
                          className="rounded bg-green-600 px-3 py-1 text-white"
                        >
                          Done
                        </button>
                      )}
                      <button
                        onClick={() => removeTask(t.id)}
                        className="rounded bg-rose-600 px-3 py-1 text-white"
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
                {tasks.length === 0 && (
                  <li className="py-4 text-gray-500">No tasks yet — add one above.</li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
