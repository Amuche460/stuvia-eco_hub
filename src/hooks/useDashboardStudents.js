import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { associationScope } from '@/lib/activeDepartment';

// duesFilter: { status: 'all' | 'paid' | 'unpaid', paidIds, paidRegs } — paid lists come from the session's verified dues
export default function useDashboardStudents(level, search, enabled, duesFilter = { status: 'all' }) {
  const client = useQueryClient();
  const parts = [associationScope()];
  if (level && level !== 'all') parts.push({ level });
  if (search) {
    const pattern = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    parts.push({ $or: ['full_name', 'reg_no', 'matric_no', 'email', 'course_of_study'].map(field => ({ [field]: { $regex: `(?i)${pattern}` } })) });
  }
  const paidIds = duesFilter.paidIds || [];
  const paidRegs = duesFilter.paidRegs || [];
  if (duesFilter.status === 'paid') parts.push({ $or: [{ id: { $in: paidIds } }, { reg_no: { $in: paidRegs } }] });
  if (duesFilter.status === 'unpaid') parts.push({ id: { $nin: paidIds } }, { reg_no: { $nin: paidRegs } });
  const query = parts.length ? { $and: parts } : {};
  const ready = enabled && (duesFilter.status === 'all' || duesFilter.ready !== false);
  const list = useInfiniteQuery({
    queryKey: ['dashboard-students', 'list', query], enabled: ready,
    initialPageParam: null,
    queryFn: ({ pageParam }) => base44.entities.Student.filter(query, { sort: 'full_name', limit: 50, ...(pageParam ? { cursor: pageParam } : {}) }),
    getNextPageParam: page => page.has_more ? page.next_cursor : undefined,
  });
  const count = useQuery({ queryKey: ['dashboard-students', 'count', query], enabled: ready, queryFn: () => base44.entities.Student.count(query) });
  return {
    students: list.data?.pages.flatMap(page => page.items) || [],
    total: count.data || 0,
    loading: enabled && (!ready || list.isPending || count.isPending),
    error: list.error || count.error,
    hasMore: list.hasNextPage,
    loadingMore: list.isFetchingNextPage,
    loadMore: () => list.fetchNextPage(),
    refresh: () => client.invalidateQueries({ queryKey: ['dashboard-students'] }),
  };
}