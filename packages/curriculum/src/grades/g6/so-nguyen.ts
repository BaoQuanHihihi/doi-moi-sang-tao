import type { TopicDef } from '../../types'

const r = String.raw

/** Lớp 6 (Kết nối tri thức) chưa học giá trị tuyệt đối: quy tắc cộng, trừ dùng “số đối” và “phần số tự nhiên”. */
export const soNguyen: TopicDef = {
  slug: 'so-nguyen',
  title: 'Số nguyên',
  skills: [
    {
      slug: 'bieu-dien-so-sanh',
      title: 'Biểu diễn và so sánh số nguyên trên trục số',
      description: r`Biểu diễn số nguyên trên trục số, so sánh hai số nguyên, sắp xếp theo thứ tự, tìm số đối.`,
      examplePattern: r`Sắp xếp các số $-5; 3; 0; -12; 7$ theo thứ tự tăng dần.`,
      errors: [
        {
          slug: 'so-sanh-so-am-nhu-so-duong',
          label: 'So sánh hai số âm theo phần số tự nhiên',
          wrongExample: r`$-12 > -5$ vì $12 > 5$`,
          tip: r`Trên trục số, số nằm bên trái thì nhỏ hơn: $-12$ ở xa về bên trái hơn $-5$, nên $-12 < -5$.`,
        },
        {
          slug: 'cho-0-la-so-duong',
          label: 'Cho rằng 0 là số nguyên dương',
          wrongExample: r`Các số nguyên dương trong dãy là $0; 3; 7$`,
          tip: r`$0$ không là số nguyên dương, cũng không là số nguyên âm; nó là mốc chia đôi trục số.`,
        },
      ],
    },
    {
      slug: 'cong-hai-so-nguyen',
      title: 'Cộng hai số nguyên cùng dấu, khác dấu',
      description: r`Cộng hai số nguyên âm (cộng hai số đối rồi đặt dấu trừ); cộng hai số nguyên khác dấu (lấy phần lớn trừ phần nhỏ, mang dấu của số có phần lớn hơn).`,
      examplePattern: r`Tính $(-15) + (-23)$; $(-31) + 18$.`,
      errors: [
        {
          slug: 'lay-dau-so-dung-truoc',
          label: 'Lấy dấu của số đứng trước thay vì dấu của số có phần lớn hơn',
          wrongExample: r`$18 + (-31) = 13$`,
          tip: r`Phần $31$ lớn hơn $18$ nên kết quả mang dấu của $-31$: $-13$. Hình dung nợ $31$ nghìn, trả $18$ nghìn, vẫn còn nợ $13$ nghìn.`,
        },
        {
          slug: 'cong-phan-so-khac-dau',
          label: 'Cộng hai phần số tự nhiên khi hai số khác dấu',
          wrongExample: r`$(-31) + 18 = -49$`,
          tip: r`Khác dấu thì lấy phần lớn trừ phần nhỏ: $31 - 18 = 13$, rồi đặt dấu của $-31$: kết quả $-13$.`,
        },
        {
          slug: 'hai-so-am-ra-duong',
          label: 'Cộng hai số âm ra số dương',
          wrongExample: r`$(-15) + (-23) = 38$`,
          tip: r`Nợ thêm nợ vẫn là nợ: tổng hai số âm luôn âm, $(-15) + (-23) = -(15 + 23) = -38$.`,
        },
      ],
    },
    {
      slug: 'tru-hai-so-nguyen',
      title: 'Trừ hai số nguyên',
      description: r`Chuyển phép trừ thành phép cộng với số đối: $a - b = a + (-b)$.`,
      examplePattern: r`Tính $7 - 12$; $(-8) - (-15)$.`,
      errors: [
        {
          slug: 'quen-doi-dau-so-tru',
          label: 'Không đổi dấu số trừ khi chuyển sang phép cộng',
          wrongExample: r`$(-8) - (-15) = (-8) + (-15) = -23$`,
          tip: r`Trừ một số là cộng với số đối của nó: $-(-15) = 15$, nên $(-8) + 15 = 7$.`,
        },
        {
          slug: 'lay-so-lon-tru-so-nho',
          label: 'Lấy số lớn trừ số nhỏ khi số bị trừ nhỏ hơn',
          wrongExample: r`$7 - 12 = 5$`,
          tip: r`Trong số nguyên, $7 - 12 = 7 + (-12) = -5$; từ $7$ lùi $12$ bước trên trục số.`,
        },
      ],
    },
    {
      slug: 'quy-tac-dau-ngoac',
      title: 'Bỏ dấu ngoặc và tính nhanh tổng đại số',
      description: r`Bỏ dấu ngoặc có dấu “+” hoặc “−” đứng trước; nhóm các số hạng hợp lí để tính nhanh.`,
      examplePattern: r`Tính nhanh $(35 - 127) - (35 + 73)$.`,
      errors: [
        {
          slug: 'doi-dau-mot-so-hang',
          label: 'Bỏ ngoặc có dấu trừ nhưng chỉ đổi dấu số hạng đầu',
          wrongExample: r`$-(35 + 73) = -35 + 73$`,
          tip: r`Dấu trừ trước ngoặc đổi dấu mọi số hạng trong ngoặc: $-(35 + 73) = -35 - 73$.`,
        },
        {
          slug: 'doi-dau-khi-truoc-la-cong',
          label: 'Đổi dấu cả khi trước ngoặc là dấu cộng',
          wrongExample: r`$+(35 - 127) = -35 + 127$`,
          tip: r`Trước ngoặc là dấu $+$ thì giữ nguyên dấu các số hạng: $35 - 127$.`,
        },
      ],
    },
    {
      slug: 'nhan-hai-so-nguyen',
      title: 'Nhân hai số nguyên và xác định dấu của tích',
      description: r`Nhân hai số nguyên cùng dấu, khác dấu; xác định dấu của tích nhiều thừa số theo số thừa số âm.`,
      examplePattern: r`Tính $(-12) \cdot 5$; $(-4) \cdot (-25)$; tích $(-1) \cdot (-2) \cdot (-3)$ mang dấu gì?`,
      errors: [
        {
          slug: 'am-nhan-am-ra-am',
          label: 'Cho rằng âm nhân âm ra âm',
          wrongExample: r`$(-4) \cdot (-25) = -100$`,
          tip: r`Hai thừa số cùng dấu thì tích dương: $(-4) \cdot (-25) = 100$.`,
        },
        {
          slug: 'dau-tich-nhieu-thua-so',
          label: 'Xác định sai dấu khi có nhiều thừa số âm',
          wrongExample: r`$(-1) \cdot (-2) \cdot (-3) = 6$`,
          tip: r`Đếm số thừa số âm: lẻ thì tích âm, chẵn thì tích dương; ba thừa số âm nên tích là $-6$.`,
        },
      ],
    },
    {
      slug: 'chia-het-uoc-boi',
      title: 'Chia hết và tìm ước, bội của số nguyên',
      description: r`Thực hiện phép chia hết hai số nguyên; tìm các ước (cả âm và dương) và bội của một số nguyên.`,
      examplePattern: r`Tính $(-36) : 4$; tìm tất cả các ước của $-6$.`,
      errors: [
        {
          slug: 'quen-uoc-am',
          label: 'Chỉ liệt kê các ước dương',
          wrongExample: r`Các ước của $-6$ là $1; 2; 3; 6$`,
          tip: r`Với số nguyên, mỗi ước dương đi kèm một ước âm: $-6$ có các ước $\pm 1; \pm 2; \pm 3; \pm 6$.`,
        },
        {
          slug: 'sai-dau-thuong',
          label: 'Sai dấu của thương khi hai số khác dấu',
          wrongExample: r`$(-36) : 4 = 9$`,
          tip: r`Phép chia theo quy tắc dấu như phép nhân: khác dấu thì thương âm, $(-36) : 4 = -9$.`,
        },
      ],
    },
    {
      slug: 'tinh-gia-tri-bieu-thuc',
      title: 'Tính giá trị biểu thức với số nguyên',
      description: r`Tính biểu thức số nguyên có nhiều phép tính, dấu ngoặc; thay giá trị nguyên âm của chữ vào biểu thức.`,
      examplePattern: r`Tính giá trị của biểu thức $2x - 15$ tại $x = -4$; tính $(-8) \cdot 5 + 40 : (-2)$.`,
      errors: [
        {
          slug: 'thay-so-am-khong-ngoac',
          label: 'Thay số âm vào biểu thức mà không đặt trong ngoặc',
          wrongExample: r`$2x - 15$ tại $x = -4$: $2 - 4 - 15 = -17$`,
          tip: r`Thay số âm thì đặt trong ngoặc: $2 \cdot (-4) - 15 = -8 - 15 = -23$.`,
        },
        {
          slug: 'cong-truoc-nhan-chia',
          label: 'Cộng, trừ trước nhân, chia khi có số âm',
          wrongExample: r`$(-8) \cdot 5 + 40 : (-2) = (-40 + 40) : (-2) = 0$`,
          tip: r`Nhân, chia trước: $(-40) + (-20) = -60$.`,
        },
      ],
    },
    {
      slug: 'toan-thuc-te',
      title: 'Dùng số nguyên trong bài toán nhiệt độ, độ cao, lãi lỗ',
      description: r`Biểu diễn đại lượng có hướng (nhiệt độ dưới $0^\circ\mathrm{C}$, độ sâu, số tiền lỗ) bằng số nguyên âm và tính toán.`,
      examplePattern: r`Nhiệt độ buổi sáng là $-5^\circ\mathrm{C}$, đến trưa tăng thêm $8^\circ\mathrm{C}$. Nhiệt độ buổi trưa là bao nhiêu?`,
      errors: [
        {
          slug: 'chon-sai-dau-dai-luong',
          label: 'Biểu diễn đại lượng giảm, lỗ, dưới mực nước biển bằng số dương',
          wrongExample: r`Tàu ngầm ở độ sâu $50$ m dưới mực nước biển có độ cao $50$ m`,
          tip: r`Quy ước: trên mực nước biển là dương, dưới mực nước biển là âm; nên độ cao là $-50$ m.`,
        },
        {
          slug: 'tang-ma-tru',
          label: 'Nhiệt độ tăng nhưng lại dùng phép trừ',
          wrongExample: r`$-5 - 8 = -13$, nên buổi trưa $-13^\circ\mathrm{C}$`,
          tip: r`Tăng thì cộng: $-5 + 8 = 3^\circ\mathrm{C}$; vẽ nhiệt kế để em thấy vạch đi lên.`,
        },
      ],
    },
  ],
}
