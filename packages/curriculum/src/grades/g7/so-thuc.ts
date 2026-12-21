import type { TopicDef } from '../../types'

const r = String.raw

export const soThuc: TopicDef = {
  slug: 'so-thuc',
  title: 'Số thực',
  skills: [
    {
      slug: 'thap-phan-vo-han-tuan-hoan',
      title: 'Viết phân số dưới dạng số thập phân hữu hạn hoặc vô hạn tuần hoàn',
      description: r`Chia tử cho mẫu để viết phân số thành số thập phân hữu hạn hoặc vô hạn tuần hoàn; xác định chu kì và viết gọn, ví dụ $0{,}(3)$.`,
      examplePattern: r`Viết $\frac{5}{6}$ và $\frac{3}{11}$ dưới dạng số thập phân rồi chỉ ra chu kì.`,
      errors: [
        {
          slug: 'sai-chu-ki',
          label: 'Lấy cả phần không lặp vào chu kì',
          wrongExample: r`$\frac{5}{6} = 0{,}8333\ldots = 0{,}(83)$`,
          tip: r`Chu kì là nhóm chữ số lặp lại liên tục: chỉ có $3$ lặp lại, nên $\frac{5}{6} = 0{,}8(3)$.`,
        },
        {
          slug: 'viet-thanh-huu-han',
          label: 'Viết số thập phân vô hạn tuần hoàn thành số hữu hạn',
          wrongExample: r`$\frac{3}{11} = 0{,}27$`,
          tip: r`Chia tiếp vài bước để thấy $27$ lặp mãi: $\frac{3}{11} = 0{,}2727\ldots = 0{,}(27)$; dấu $=$ không dùng cho số đã làm tròn.`,
        },
      ],
    },
    {
      slug: 'can-bac-hai-so-hoc',
      title: 'Tính căn bậc hai số học',
      description: r`Tính căn bậc hai số học của số không âm (số chính phương, phân số, số thập phân đơn giản); biết $\sqrt{a} \geq 0$.`,
      examplePattern: r`Tính $\sqrt{81}$, $\sqrt{0{,}49}$, $\sqrt{\frac{25}{36}}$.`,
      errors: [
        {
          slug: 'can-co-gia-tri-am',
          label: 'Cho rằng căn bậc hai số học có thể âm',
          wrongExample: r`$\sqrt{81} = \pm 9$`,
          tip: r`Căn bậc hai số học luôn không âm: $\sqrt{81} = 9$; $-9$ chỉ là một số có bình phương bằng $81$.`,
        },
        {
          slug: 'chia-doi-thay-khai-can',
          label: 'Chia đôi thay vì khai căn',
          wrongExample: r`$\sqrt{0{,}49} = 0{,}245$`,
          tip: r`Tìm số không âm có bình phương bằng $0{,}49$: $0{,}7^2 = 0{,}49$ nên $\sqrt{0{,}49} = 0{,}7$.`,
        },
      ],
    },
    {
      slug: 'nhan-biet-so-vo-ti',
      title: 'Phân biệt số vô tỉ và số hữu tỉ',
      description: r`Nhận biết số vô tỉ (số thập phân vô hạn không tuần hoàn như $\sqrt{2}$, $\pi$) và phân biệt với số hữu tỉ.`,
      examplePattern: r`Trong các số $\sqrt{16}$; $\sqrt{7}$; $0{,}(12)$; $\pi$, số nào là số vô tỉ?`,
      errors: [
        {
          slug: 'co-can-la-vo-ti',
          label: 'Cho rằng mọi số có dấu căn đều là số vô tỉ',
          wrongExample: r`$\sqrt{16}$ là số vô tỉ`,
          tip: r`$\sqrt{16} = 4$ là số hữu tỉ; chỉ căn của số không chính phương (như $\sqrt{7}$) mới là số vô tỉ.`,
        },
        {
          slug: 'vo-han-la-vo-ti',
          label: 'Cho rằng số thập phân vô hạn nào cũng là số vô tỉ',
          wrongExample: r`$0{,}(12)$ là số vô tỉ vì có vô hạn chữ số`,
          tip: r`Số thập phân vô hạn tuần hoàn biểu diễn một số hữu tỉ (ví dụ $0{,}(3) = \frac{1}{3}$); số vô tỉ là vô hạn không tuần hoàn.`,
        },
      ],
    },
    {
      slug: 'gia-tri-tuyet-doi',
      title: 'Tính giá trị tuyệt đối và tìm x biết |x| = a',
      description: r`Tính giá trị tuyệt đối của số thực; tìm $x$ biết $|x| = a$ (xét $a > 0$, $a = 0$, $a < 0$).`,
      examplePattern: r`Tính $|-3{,}5|$; tìm $x$, biết $|x| = \frac{2}{3}$.`,
      errors: [
        {
          slug: 'tri-tuyet-doi-am',
          label: 'Cho rằng giá trị tuyệt đối của số âm là số âm',
          wrongExample: r`$|-3{,}5| = -3{,}5$`,
          tip: r`Giá trị tuyệt đối là khoảng cách đến $0$ nên không âm: $|-3{,}5| = 3{,}5$.`,
        },
        {
          slug: 'thieu-gia-tri-am',
          label: 'Bỏ sót giá trị âm khi tìm x',
          wrongExample: r`$|x| = \frac{2}{3} \Rightarrow x = \frac{2}{3}$`,
          tip: r`Có hai điểm cách $0$ một khoảng $\frac{2}{3}$: $x = \frac{2}{3}$ hoặc $x = -\frac{2}{3}$.`,
        },
        {
          slug: 'tri-tuyet-doi-bang-so-am',
          label: 'Vẫn tìm ra x khi |x| bằng một số âm',
          wrongExample: r`$|x| = -5 \Rightarrow x = -5$`,
          tip: r`Giá trị tuyệt đối không thể âm, nên không có $x$ nào thỏa mãn $|x| = -5$; thay thử $|-5| = 5$.`,
        },
      ],
    },
    {
      slug: 'so-sanh-so-thuc',
      title: 'So sánh và sắp xếp số thực',
      description: r`So sánh hai số thực (số thập phân, căn bậc hai số học, $\pi$) bằng cách viết dạng thập phân hoặc bình phương hai số không âm.`,
      examplePattern: r`So sánh $\sqrt{10}$ và $3{,}2$; sắp xếp $-\sqrt{2}$; $-1{,}5$; $\pi$; $3{,}14$ theo thứ tự tăng dần.`,
      errors: [
        {
          slug: 'so-so-duoi-can',
          label: 'So sánh số dưới dấu căn với số không có căn',
          wrongExample: r`$\sqrt{10} > 3{,}2$ vì $10 > 3{,}2$`,
          tip: r`So cùng dạng: $\sqrt{10} \approx 3{,}162 < 3{,}2$, hoặc bình phương hai số: $10 < 10{,}24$.`,
        },
        {
          slug: 'so-sanh-so-am',
          label: 'So sánh hai số thực âm như hai số dương',
          wrongExample: r`$-\sqrt{2} < -1{,}5$`,
          tip: r`$\sqrt{2} \approx 1{,}414 < 1{,}5$ nên $-\sqrt{2} > -1{,}5$; với số âm, phần số lớn hơn thì số nhỏ hơn.`,
        },
      ],
    },
    {
      slug: 'lam-tron-theo-do-chinh-xac',
      title: 'Làm tròn số với độ chính xác cho trước',
      description: r`Xác định hàng cần làm tròn từ độ chính xác (ví dụ $0{,}005$ thì làm tròn đến hàng phần trăm) rồi làm tròn đúng quy tắc.`,
      examplePattern: r`Làm tròn $\sqrt{2} = 1{,}41421\ldots$ với độ chính xác $0{,}005$.`,
      errors: [
        {
          slug: 'hieu-sai-do-chinh-xac',
          label: 'Hiểu độ chính xác là hàng cần làm tròn',
          wrongExample: r`Độ chính xác $0{,}005$ nên làm tròn đến hàng phần nghìn: $1{,}414$`,
          tip: r`Độ chính xác $0{,}005$ là nửa đơn vị hàng phần trăm, nên làm tròn đến hàng phần trăm: $1{,}41$.`,
        },
        {
          slug: 'lam-tron-xuong-sai',
          label: 'Làm tròn xuống khi chữ số bỏ đi lớn hơn hoặc bằng 5',
          wrongExample: r`Làm tròn $3{,}146$ đến hàng phần trăm được $3{,}14$`,
          tip: r`Chữ số bỏ đi đầu tiên là $6 \geq 5$ nên cộng $1$ vào hàng phần trăm: $3{,}15$.`,
        },
      ],
    },
  ],
}
