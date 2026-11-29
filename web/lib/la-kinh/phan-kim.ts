import { urlTheoNgonNgu } from "@/lib/ngon-ngu";

export interface MucPhanKim {
  chi_so_120?: number;
  son?: string;
  son_hien?: string;
  o_thu: number;
  can_chi: string;
  ky_hieu_han: string;
  loai: "co" | "vuong" | "quy_giap_sat" | "tuong" | "hu";
  cat: boolean;
  nhan: string;
  ky_hieu_loai_han: string;
  song_son: string;
  song_son_han: string;
  do_tu: number;
  do_tam?: number;
  do_den: number;
}

export interface MucSonPhanKim {
  stt: number;
  son: string;
  son_hien: string;
  ky_hieu_han: string;
  quai: string;
  phuong: string;
  chinh_ngu_hanh_ma: string;
  chinh_ngu_hanh: string;
  chinh_ngu_hanh_han: string;
  do_tu: number;
  do_tam: number;
  do_den: number;
  phan_kim_5: MucPhanKim[];
}

export interface Vong120PhanKim {
  son_24: MucSonPhanKim[];
  phan_kim_120: MucPhanKim[];
  nguon_co_thu: { ma_nguon: string; ten_sach: string; trang_thai_doi_chieu: string; ghi_chu_nguon: string };
}

export type NguonDoHuong = "cam_bien" | "ban_do" | "nhap_tay";

export interface KetQuaPhanKimDo {
  do_huong: number;
  do_toa: number;
  ket_luan_doi_song: string;
  huong_dia_ban: {
    son: string; son_hien: string; ky_hieu_han: string;
    chinh_ngu_hanh: string; chinh_ngu_hanh_han: string;
    do_tam_son: number; lech_tam_do: number; phan_thu_10: number;
    phan_kim: MucPhanKim;
  };
  toa_dia_ban: {
    son: string; son_hien: string; ky_hieu_han: string;
    chinh_ngu_hanh: string; chinh_ngu_hanh_han: string;
    do_tam_son: number; lech_tam_do: number; phan_thu_10: number;
    phan_kim: MucPhanKim;
  };
  toa_thien_ban: {
    son: string; son_hien: string; ky_hieu_han: string;
    chinh_ngu_hanh: string; chinh_ngu_hanh_han: string;
    do_tam_son: number; lech_tam_do: number; phan_thu_10: number;
    phan_kim: MucPhanKim;
  };
  nam_phan_kim_son_toa: MucPhanKim[];
  luong_ban_vuong_tuong: boolean;
  trung_phung_72_long: boolean;
  vung_nguong: string;
  so_sanh_nguong: {
    huyen_khong_3_do: "ha_quai" | "the_quai";
    tam_that_4_5_do: "chinh_huong" | "kiem_huong";
    khac_biet_hai_phai: boolean;
    giai_thich: string;
  };
  do_tin_cam_bien: {
    nguon_do: NguonDoHuong;
    sai_so_do: number;
    du_phan_giai_3_do: boolean;
    so_phan_kim_trong_dai: number;
    so_son_trong_dai: number;
    son_trong_dai: string[];
    canh_bao_thuc_te: string;
  };
  nguon_co_thu: { ma_nguon: string; ten_sach: string; trang_thai_doi_chieu: string; ghi_chu_nguon: string };
}

const _cacheVong: Record<string, Vong120PhanKim | null> = {};
const _dangTaiVong: Record<string, Promise<Vong120PhanKim | null> | undefined> = {};

export function taiVong120PhanKim(en = false): Promise<Vong120PhanKim | null> {
  const k = en ? "en" : "vi";
  if (_cacheVong[k]) return Promise.resolve(_cacheVong[k]);
  if (!_dangTaiVong[k]) {
    _dangTaiVong[k] = fetch(urlTheoNgonNgu("/api/phongthuy/la-kinh-phan-kim"))
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && Array.isArray(d.phan_kim_120) && d.phan_kim_120.length === 120) {
          _cacheVong[k] = d as Vong120PhanKim;
          return _cacheVong[k];
        }
        return null;
      })
      .catch(() => null);
  }
  return _dangTaiVong[k]!;
}

export async function traPhanKimDo(
  doHuong: number,
  saiSoDo = 4.0,
  nguonDo: NguonDoHuong = "cam_bien",
): Promise<KetQuaPhanKimDo | null> {
  try {
    const qs = `?do_huong=${encodeURIComponent(String(doHuong))}&sai_so_do=${encodeURIComponent(String(saiSoDo))}&nguon_do=${encodeURIComponent(nguonDo)}`;
    const r = await fetch(urlTheoNgonNgu(`/api/phongthuy/la-kinh-phan-kim${qs}`));
    if (!r.ok) return null;
    const d = await r.json();
    return d && d.toa_dia_ban ? (d as KetQuaPhanKimDo) : null;
  } catch {
    return null;
  }
}
