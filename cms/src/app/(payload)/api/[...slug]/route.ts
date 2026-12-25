/* Sinh bởi Payload, có sửa tay ở GET (CMS-11: mỗi lượt đọc xem lịch xuất bản tới giờ chưa). Sinh lại tệp thì giữ phần này. */
import config from '@payload-config'
import '@payloadcms/next/css'
import { henChayLich } from '../../../../lib/lich-tu-chay'
import {
  REST_DELETE,
  REST_GET,
  REST_OPTIONS,
  REST_PATCH,
  REST_POST,
  REST_PUT,
} from '@payloadcms/next/routes'

const doc = REST_GET(config)
export const GET: typeof doc = (req, ctx) => {
  henChayLich(config)
  return doc(req, ctx)
}
export const POST = REST_POST(config)
export const DELETE = REST_DELETE(config)
export const PATCH = REST_PATCH(config)
export const PUT = REST_PUT(config)
export const OPTIONS = REST_OPTIONS(config)
