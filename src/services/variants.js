import axiosClient from './axios';

// List all variants (optionally with query params)
export const getVariants = async (params = {}) => {
  const { data } = await axiosClient.get('/variants', { params });
  // Support either { data: [...] } or plain array
  return data?.data ?? data;
};

// Get single variant by id
export const getVariant = async (id) => {
  const { data } = await axiosClient.get(`/variants/${id}`);
  return data?.data ?? data;
};

// Create a new variant
export const createVariant = async ({ name, price_modifier, currency }) => {
  const payload = { name, currency };
  if (price_modifier !== undefined && price_modifier !== null && price_modifier !== '') {
    payload.price_modifier = Number(price_modifier);
  }
  const { data } = await axiosClient.post('/variants', payload);
  return data?.data ?? data;
};

// Update an existing variant
export const updateVariant = async (id, { name, price_modifier, currency }) => {
  const payload = { name, currency };
  if (price_modifier !== undefined && price_modifier !== null && price_modifier !== '') {
    payload.price_modifier = Number(price_modifier);
  }
  const { data } = await axiosClient.put(`/variants/${id}`, payload);
  return data?.data ?? data;
};

// Delete a variant
export const deleteVariant = async (id) => {
  const { data } = await axiosClient.delete(`/variants/${id}`);
  return data?.data ?? data;
};
