import type { TopicDef } from '../../types'

const r = String.raw

export const bieuDoQuatTron: TopicDef = {
  slug: 'bieu-do-quat-tron',
  title: 'Thu thập, phân loại dữ liệu và biểu đồ hình quạt tròn',
  skills: [
    {
      slug: 'phan-loai-du-lieu',
      title: 'Phân loại dữ liệu định tính, định lượng và xét tính đại diện',
      description: r`Phân loại dữ liệu thành định tính (tính chất, phân loại) và định lượng (số); nhận ra mẫu khảo sát không đảm bảo tính đại diện.`,
      examplePattern: r`Dữ liệu “môn học yêu thích” và “số giờ tự học mỗi ngày” thuộc loại dữ liệu nào?`,
      errors: [
        {
          slug: 'nham-dinh-tinh-dinh-luong',
          label: 'Nhầm dữ liệu định tính với định lượng',
          wrongExample: r`“Môn học yêu thích” là dữ liệu định lượng vì có $12$ bạn chọn Toán`,
          tip: r`Tên môn học là dữ liệu định tính; số bạn chọn mỗi môn (ví dụ $12$) mới là số liệu.`,
        },
        {
          slug: 'mau-khong-dai-dien',
          label: 'Không nhận ra mẫu khảo sát thiếu tính đại diện',
          wrongExample: r`Hỏi $10$ bạn đội tuyển Toán để kết luận về sở thích của cả trường $1\,000$ học sinh`,
          tip: r`Đội tuyển Toán là nhóm đặc biệt, không đại diện cho cả trường; cần chọn học sinh ở nhiều lớp, nhiều nhóm.`,
        },
      ],
    },
    {
      slug: 'doc-bieu-do-quat',
      title: 'Đọc tỉ lệ phần trăm trên biểu đồ hình quạt tròn',
      description: r`Đọc tỉ lệ phần trăm của từng thành phần theo chú giải, so sánh các thành phần, tìm phần còn thiếu nhờ tổng $100\%$.`,
      examplePattern: r`Biểu đồ hình quạt tròn cho biết tỉ lệ học sinh chọn các môn thể thao. Môn nào được chọn nhiều nhất? Tính tỉ lệ của môn còn thiếu số liệu.`,
      errors: [
        {
          slug: 'khong-dung-tong-100',
          label: 'Không dùng tổng 100% để tìm phần còn thiếu',
          wrongExample: r`Ba phần là $40\%$, $25\%$, $20\%$ nên phần còn lại là $20\%$`,
          tip: r`Tổng các phần là $100\%$: phần còn lại là $100\% - (40\% + 25\% + 20\%) = 15\%$.`,
        },
        {
          slug: 'nham-chu-giai',
          label: 'Đọc nhầm màu chú giải',
          wrongExample: r`Bóng đá chiếm $25\%$ (thực tế $25\%$ là của cầu lông)`,
          tip: r`Đối chiếu màu từng hình quạt với bảng chú giải trước khi đọc số liệu.`,
        },
      ],
    },
    {
      slug: 'tinh-so-luong',
      title: 'Tính số lượng từ tỉ lệ phần trăm trên biểu đồ',
      description: r`Tính số lượng của từng thành phần khi biết tổng số và tỉ lệ phần trăm đọc trên biểu đồ hình quạt tròn.`,
      examplePattern: r`Lớp có $40$ học sinh, biểu đồ cho biết $35\%$ học sinh thích bóng đá. Có bao nhiêu học sinh thích bóng đá?`,
      errors: [
        {
          slug: 'lay-phan-tram-lam-so-luong',
          label: 'Lấy số phần trăm làm số lượng',
          wrongExample: r`Có $35$ học sinh thích bóng đá`,
          tip: r`$35\%$ là tỉ lệ, phải nhân với tổng số: $40 \cdot 35\% = 14$ học sinh.`,
        },
        {
          slug: 'chia-cho-phan-tram',
          label: 'Chia tổng số cho tỉ lệ phần trăm',
          wrongExample: r`$40 : 35 \approx 1{,}14$ học sinh`,
          tip: r`Tìm giá trị phần trăm của một số thì nhân: $40 \cdot \frac{35}{100} = 14$.`,
        },
      ],
    },
    {
      slug: 'lap-bang-ti-le',
      title: 'Tính tỉ lệ phần trăm từ bảng số liệu để lập biểu đồ hình quạt',
      description: r`Tính tỉ lệ phần trăm từng thành phần so với tổng để lập hoặc hoàn thiện biểu đồ hình quạt tròn; chỉ dùng biểu đồ quạt cho các phần của một tổng thể.`,
      examplePattern: r`Khảo sát $50$ bạn: $20$ bạn đi xe đạp, $15$ bạn đi bộ, $15$ bạn được đưa đón. Tính tỉ lệ phần trăm từng nhóm để vẽ biểu đồ hình quạt tròn.`,
      errors: [
        {
          slug: 'chia-sai-tong',
          label: 'Chia cho một thành phần khác thay vì chia cho tổng',
          wrongExample: r`Đi xe đạp chiếm $\frac{20}{15} \cdot 100\% \approx 133\%$`,
          tip: r`Mỗi phần chia cho tổng $50$: $\frac{20}{50} = 40\%$; tổng các tỉ lệ phải bằng $100\%$.`,
        },
        {
          slug: 'quat-cho-du-lieu-thoi-gian',
          label: 'Dùng biểu đồ hình quạt cho dữ liệu thay đổi theo thời gian',
          wrongExample: r`Dùng biểu đồ hình quạt tròn biểu diễn nhiệt độ $7$ ngày trong tuần`,
          tip: r`Hình quạt biểu diễn các phần của một tổng thể; dữ liệu theo thời gian nên dùng biểu đồ đoạn thẳng.`,
        },
      ],
    },
  ],
}
