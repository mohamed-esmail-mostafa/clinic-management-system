import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import useImport from '@/hooks/use-import';
import type { Medication } from '@/types/medication';

interface MedicationDeleteModalProps {
    medication: Medication | null;
    isDeleting: boolean;
    onClose: () => void;
    onConfirm: () => void;
}

export default function MedicationDeleteModal({
    medication,
    isDeleting,
    onClose,
    onConfirm,
}: MedicationDeleteModalProps) {
    const { t } = useImport();

    return (
        <Dialog
            open={Boolean(medication)}
            onOpenChange={(open) => {
                if (!open) {
onClose();
}
            }}
        >
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="text-red-600 flex items-center gap-2">
                        <AlertCircle className="h-5 w-5" />
                        {t('medications.delete', 'Delete Medication')}
                    </DialogTitle>
                    <DialogDescription>
                        {t(
                            'medications.delete_confirm',
                            'Are you sure you want to delete this medication?',
                        )}
                        {medication && (
                            <span className="block mt-2 font-bold text-gray-900 dark:text-white">
                                {medication.name}{' '}
                                {medication.strength
                                    ? `(${medication.strength} ${medication.unit || ''})`
                                    : ''}
                            </span>
                        )}
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter className="gap-2">
                    <Button type="button" variant="outline" onClick={onClose}>
                        {t('common.cancel', 'Cancel')}
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        onClick={onConfirm}
                        disabled={isDeleting}
                    >
                        {isDeleting
                            ? t('common.processing', 'Deleting...')
                            : t('common.delete', 'Delete')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
