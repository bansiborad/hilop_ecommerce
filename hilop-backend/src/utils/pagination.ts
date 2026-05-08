import type { FilterQuery, Model } from 'mongoose';

export interface PaginateOptions {
  page?: number;
  limit?: number;
}

export interface PaginatedResult<T> {
  data: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export async function paginateModel<T>(
  model: Model<T>,
  query: FilterQuery<T>,
  opts: PaginateOptions,
  sort: Record<string, 1 | -1> = { createdAt: -1 }
): Promise<PaginatedResult<T>> {
  const page = Math.max(1, opts.page ?? 1);
  const limit = Math.min(100, Math.max(1, opts.limit ?? 20));
  const skip = (page - 1) * limit;
  const [data, total] = await Promise.all([
    model.find(query).sort(sort).skip(skip).limit(limit).lean().exec(),
    model.countDocuments(query)
  ]);
  return {
    data: data as T[],
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 1
  };
}
