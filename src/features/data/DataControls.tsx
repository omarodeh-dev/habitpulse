import { DatabaseZap, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { allDataReset, sampleDataLoaded } from '@/app/sharedActions';
import { useAppDispatch } from '@/app/store';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { buildSampleData, type SampleTranslator } from '@/features/data/sampleData';

type DataAction = 'sample' | 'reset';

/** Confirmation state and the dispatch for Load Sample Data / Reset All Data. */
function useDataActions() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [pending, setPending] = useState<DataAction | null>(null);
  const translate: SampleTranslator = (key) => ({
    name: t(`data.samples.${key}.name`),
    notes: t(`data.samples.${key}.notes`),
  });
  const confirm = () => {
    if (pending === 'sample') dispatch(sampleDataLoaded(buildSampleData(new Date(), translate)));
    if (pending === 'reset') {
      dispatch(allDataReset());
      navigate('/');
    }
    setPending(null);
  };
  return { pending, request: setPending, cancel: () => setPending(null), confirm };
}

export function DataControls() {
  const { t } = useTranslation();
  const { pending, request, cancel, confirm } = useDataActions();
  const prefix = pending === 'reset' ? 'data.reset' : 'data.sample';
  return (
    <div className="flex flex-wrap gap-2">
      <DataButtons onRequest={request} />
      <ConfirmDialog
        open={pending !== null}
        title={t(`${prefix}Title`)}
        body={t(`${prefix}Body`)}
        confirmLabel={t(`${prefix}Confirm`)}
        onConfirm={confirm}
        onCancel={cancel}
      />
    </div>
  );
}

function DataButtons({ onRequest }: { onRequest: (action: DataAction) => void }) {
  const { t } = useTranslation();
  return (
    <>
      <Button variant="secondary" size="sm" onClick={() => onRequest('sample')}>
        <DatabaseZap className="size-4" aria-hidden="true" />
        {t('data.loadSample')}
      </Button>
      <Button variant="ghost" size="sm" className="text-rose-600 hover:bg-rose-50" onClick={() => onRequest('reset')}>
        <RotateCcw className="size-4" aria-hidden="true" />
        {t('data.reset')}
      </Button>
    </>
  );
}
