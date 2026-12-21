import type { TopicDef } from '../../types'

const r = String.raw

export const duLieu: TopicDef = {
  slug: 'du-lieu',
  title: 'Thu thập, biểu diễn và phân tích dữ liệu',
  skills: [
    {
      slug: 'phan-loai-du-lieu',
      title: 'Phân loại dữ liệu định tính, định lượng rời rạc và liên tục',
      description: r`Phân loại dữ liệu thành định tính (có thể có thứ tự) và định lượng (rời rạc: đếm được; liên tục: đo được, nhận mọi giá trị trong một khoảng).`,
      examplePattern: r`Trong các dữ liệu: cân nặng (kg), số anh chị em ruột, nơi sinh, mức độ yêu thích môn Toán, dữ liệu nào là định lượng rời rạc, định lượng liên tục?`,
      errors: [
        {
          slug: 'nham-roi-rac-lien-tuc',
          label: 'Nhầm dữ liệu liên tục với dữ liệu rời rạc',
          wrongExample: r`Cân nặng $45{,}5$ kg là dữ liệu định lượng rời rạc`,
          tip: r`Cân nặng đo được và có thể nhận mọi giá trị trong một khoảng nên là liên tục; số anh chị em đếm được mới là rời rạc.`,
        },
        {
          slug: 'thu-tu-la-dinh-luong',
          label: 'Cho dữ liệu định tính có thứ tự là định lượng',
          wrongExample: r`Mức độ yêu thích (Rất thích, Thích, Bình thường, Không thích) là định lượng vì có $4$ mức`,
          tip: r`Các mức được mô tả bằng chữ là dữ liệu định tính (có thứ tự); định lượng là số đo hoặc số đếm.`,
        },
      ],
    },
    {
      slug: 'tinh-hop-li',
      title: 'Phát hiện dữ liệu không hợp lí',
      description: r`Kiểm tra dữ liệu theo phạm vi thực tế, tổng tỉ lệ phần trăm, tính nhất quán giữa các bảng để phát hiện số liệu sai.`,
      examplePattern: r`Bảng chiều cao học sinh một lớp có các giá trị $1{,}52$ m; $1{,}60$ m; $16$ m; $1{,}48$ m. Giá trị nào không hợp lí?`,
      errors: [
        {
          slug: 'giu-gia-tri-vo-li',
          label: 'Tính toán với cả giá trị vô lí',
          wrongExample: r`Chiều cao trung bình tính cả giá trị $16$ m`,
          tip: r`Rà từng giá trị trước khi tính: học sinh không thể cao $16$ m (có thể ghi nhầm $1{,}6$ m).`,
        },
        {
          slug: 'tong-ti-le-khac-100',
          label: 'Không kiểm tra tổng các tỉ lệ phần trăm',
          wrongExample: r`Bảng có $40\% + 35\% + 30\% = 105\%$ nhưng vẫn dùng để vẽ biểu đồ hình quạt`,
          tip: r`Các phần của một tổng thể phải cộng đúng $100\%$; tổng khác $100\%$ là dấu hiệu số liệu sai.`,
        },
      ],
    },
    {
      slug: 'chuyen-doi-bieu-dien',
      title: 'Chuyển dữ liệu giữa bảng và các loại biểu đồ',
      description: r`Đọc dữ liệu từ biểu đồ cột, cột kép, hình quạt tròn, đoạn thẳng để lập bảng và ngược lại; chọn dạng biểu diễn phù hợp với mục đích.`,
      examplePattern: r`Từ biểu đồ cột kép về số học sinh nam, nữ yêu thích từng môn học, hãy lập bảng thống kê tương ứng.`,
      errors: [
        {
          slug: 'doc-nham-cot-kep',
          label: 'Đọc nhầm cột trong biểu đồ cột kép',
          wrongExample: r`Đọc cột nữ thành cột nam: số học sinh nam thích Toán là $12$`,
          tip: r`Mỗi cặp cột có hai màu; đối chiếu chú giải trước khi đọc từng cột.`,
        },
        {
          slug: 'chon-sai-bieu-do',
          label: 'Chọn biểu đồ không phù hợp với mục đích',
          wrongExample: r`Dùng biểu đồ hình quạt tròn để so sánh điểm trung bình của $4$ lớp`,
          tip: r`Điểm trung bình của các lớp không phải các phần của một tổng thể; so sánh giữa các nhóm dùng biểu đồ cột.`,
        },
      ],
    },
    {
      slug: 'bieu-do-gay-hieu-lam',
      title: 'Nhận ra biểu đồ gây hiểu lầm',
      description: r`Phát hiện biểu đồ có trục không bắt đầu từ $0$, khoảng chia không đều hoặc đơn vị khác nhau làm sai lệch cảm nhận về số liệu.`,
      examplePattern: r`Biểu đồ cột có trục đứng bắt đầu từ $90$; cột A ($96$) trông cao gấp ba cột B ($92$). Có thể kết luận A gấp ba B không?`,
      errors: [
        {
          slug: 'so-chieu-cao-cot',
          label: 'So sánh theo chiều cao cột thay vì số liệu',
          wrongExample: r`Cột A cao gấp $3$ lần cột B trên hình nên $96$ gấp $3$ lần $92$`,
          tip: r`Đọc số liệu trên trục: $96$ chỉ hơn $92$ khoảng $4\%$; trục bắt đầu từ $90$ làm chênh lệch trông lớn hơn.`,
        },
        {
          slug: 'bo-qua-don-vi',
          label: 'So sánh hai số liệu khác đơn vị',
          wrongExample: r`Tỉnh A có $3$ (nghìn người), tỉnh B có $5$ (trăm người) nên tỉnh B đông hơn`,
          tip: r`Đổi về cùng đơn vị: $3\,000$ người so với $500$ người, tỉnh A đông hơn.`,
        },
      ],
    },
    {
      slug: 'phan-tich-ket-luan',
      title: 'Phân tích số liệu và rút ra kết luận',
      description: r`Tính mức tăng, tỉ lệ phần trăm, so sánh các nhóm từ biểu đồ; đưa ra kết luận phù hợp với phạm vi dữ liệu.`,
      examplePattern: r`Biểu đồ đoạn thẳng cho số lượt khách từ năm $2019$ đến $2023$. Năm nào tăng nhiều nhất so với năm trước? Tăng bao nhiêu phần trăm?`,
      errors: [
        {
          slug: 'ket-luan-vuot-du-lieu',
          label: 'Kết luận vượt quá phạm vi dữ liệu',
          wrongExample: r`Khảo sát $30$ bạn một lớp thấy bóng đá được yêu thích nhất nên học sinh cả nước thích bóng đá nhất`,
          tip: r`Kết luận chỉ đúng với nhóm đã khảo sát; một lớp không đại diện cho học sinh cả nước.`,
        },
        {
          slug: 'phan-tram-sai-goc',
          label: 'Tính phần trăm tăng so với giá trị sau',
          wrongExample: r`Từ $200$ lên $250$: tăng $\frac{50}{250} = 20\%$`,
          tip: r`“So với năm trước” thì lấy năm trước làm gốc: $\frac{50}{200} = 25\%$.`,
        },
      ],
    },
  ],
}
