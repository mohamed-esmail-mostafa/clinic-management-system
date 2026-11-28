import { useState } from 'react';
import { router } from '@inertiajs/react';
import { toast } from 'sonner';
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
import { Clinic } from '@/types/clinic';

interface ClinicDeleteModalProps {
    clinic: Clinic | null;
    onClose: () => void;
}

export default function ClinicDeleteModal({
    clinic,
    onClose,
}: ClinicDeleteModalProps) {
    const { tClinic, tc } = useImport();
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = () => {
        if (!clinic) return;
        setIsDeleting(true);

        router.delete(`/admin/clinics/${clinic.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(tClinic('deleted_success'));
                onClose();
            },
            onFinish: () => setIsDeleting(false),
        });
    };

    return (
        <Dialog open={!!clinic} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-md rounded-2xl bg-white dark:bg-gray-900">
                <DialogHeader>
                    <DialogTitle className="text-lg font-bold text-gray-900 dark:text-gray-100">
                        {tClinic('delete')}
                    </DialogTitle>
                    <DialogDescription className="text-sm text-gray-500 mt-2">
                        {tClinic('delete_confirm')}{' '}
                        <strong className="text-gray-900 dark:text-gray-100">
                            {clinic?.name}
                        </strong>
                    </DialogDescription>
                </DialogHeader>

                <DialogFooter className="gap-2 sm:gap-0 mt-4">
                    <Button
                        variant="outline"
                        onClick={onClose}
                        disabled={isDeleting}
                        className="rounded-xl h-10 px-4 cursor-pointer"
                    >
                        {tc('cancel')}
                    </Button>
                    <Button
                        variant="destructive"
                        onClick={handleDelete}
                        disabled={isDeleting}
                        className="rounded-xl h-10 px-4 font-medium cursor-pointer"
                    >
                        {isDeleting ? tc('deleting') : tc('delete')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
