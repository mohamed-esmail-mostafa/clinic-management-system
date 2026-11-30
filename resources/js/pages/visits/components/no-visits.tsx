import { Plus, Stethoscope } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import useImport from '@/hooks/use-import';

interface NoVisitsProps {
    handleOpenAdd: () => void;
}

export default function NoVisits({ handleOpenAdd }: NoVisitsProps) {
    const { tVisits } = useImport();

    return (
        <Card className="border-gray-200 dark:border-gray-800 border-dashed shadow-xs text-center py-12">
            <CardContent>
                <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-3">
                    <Stethoscope className="h-7 w-7" />
                </div>
                <p className="text-gray-600 dark:text-gray-300 font-semibold">
                    {tVisits('no_visits')}
                </p>
                <Button
                    type="button"
                    onClick={handleOpenAdd}
                    variant="outline"
                    className="mt-4 gap-2 cursor-pointer"
                >
                    <Plus className="h-4 w-4" />
                    <span>{tVisits('add_new')}</span>
                </Button>
            </CardContent>
        </Card>
    );
}
